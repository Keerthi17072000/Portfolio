import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Serves /api/chat during `npm run dev` using the same handler as production.
function chatApi(env) {
  return {
    name: 'chat-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res) => {
        try {
          const { handleChat } = await server.ssrLoadModule('/server/chatHandler.js')
          await handleChat(req, res, env)
        } catch (err) {
          console.error('[chat]', err)
          res.statusCode = 500
          res.end()
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return { plugins: [react(), chatApi(env)] }
})
