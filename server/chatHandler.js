// POST /api/chat  { messages: [{ role, content }] }  ->  { reply }
// Needs ANTHROPIC_API_KEY. Without it the endpoint answers 503 and the site
// falls back to its built-in offline answers.
import { buildSystemPrompt } from './context.js'

const WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS = 20
const hits = new Map()

function rateLimited(ip) {
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS)
  if (recent.length >= MAX_REQUESTS) { hits.set(ip, recent); return true }
  recent.push(now)
  hits.set(ip, recent)
  return false
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => {
      data += chunk
      if (data.length > 20000) { reject(new Error('too large')); req.destroy() }
    })
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })
}

function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

export async function handleChat(req, res, env = process.env) {
  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' })

  const key = env.ANTHROPIC_API_KEY
  if (!key) return send(res, 503, { error: 'no_key' })
  if (rateLimited(req.socket.remoteAddress || 'unknown')) return send(res, 429, { error: 'rate_limited' })

  let messages
  try {
    const body = JSON.parse(await readBody(req))
    messages = (Array.isArray(body.messages) ? body.messages : [])
      .slice(-8)
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.content || '').slice(0, 500),
      }))
      .filter((m) => m.content.trim())
    while (messages.length && messages[0].role !== 'user') messages.shift()
    if (!messages.length || messages[messages.length - 1].role !== 'user') throw new Error('bad messages')
  } catch {
    return send(res, 400, { error: 'bad_request' })
  }

  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
        max_tokens: 400,
        system: buildSystemPrompt(),
        messages,
      }),
    })
    if (!upstream.ok) {
      console.error('[chat] Anthropic API error', upstream.status, await upstream.text())
      return send(res, 502, { error: 'upstream' })
    }
    const data = await upstream.json()
    const reply = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('').trim()
    return send(res, 200, { reply })
  } catch (err) {
    console.error('[chat] request failed', err)
    return send(res, 502, { error: 'upstream' })
  }
}
