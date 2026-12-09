// Offline answers built from src/data.js. Used when the AI backend isn't available,
// so the chatbot always works, even on static hosting with no API key.
import { profile, skills, projects, experience, bio } from '../data.js'

export const suggestions = [
  'What does Keerthivasan do?',
  'What are the skills?',
  'Show me the projects',
  'How can I contact him?',
]

const has = (t, words) => words.some((w) => t.includes(w))
const list = (arr) => arr.join(', ')

export function localAnswer(input) {
  const t = input.toLowerCase().trim()
  const name = profile.name

  if (/^(hi|hello|hey|hola|good (morning|afternoon|evening))\b/.test(t)) {
    return `Hi! I can tell you about ${name}'s experience, skills, projects and how to get in touch. What would you like to know?`
  }
  if (has(t, ['thank', 'thanks'])) return 'You’re welcome! Ask me anything else about ' + name + '.'
  if (/\b(bye|goodbye|see you)\b/.test(t)) return 'Thanks for stopping by!'

  if (has(t, ['contact', 'email', 'reach', 'mail', 'linkedin', 'github', 'social', 'get in touch', 'phone'])) {
    const socials = profile.socials.map((s) => `${s.label}: ${s.href}`).join('\n')
    return `You can email ${name} at ${profile.email}.\n${socials}`
  }
  if (has(t, ['resume', 'cv', 'curriculum'])) {
    return bio.resume ? `Here is ${name}'s resume: ${bio.resume}` : `For a resume, please email ${profile.email}.`
  }
  if (has(t, ['available', 'availability', 'hire', 'hiring', 'freelance', 'open to', 'looking for', 'notice'])) {
    return `${bio.availability || 'Please get in touch to discuss availability'}. The best way to reach ${name} is ${profile.email}.`
  }
  if (has(t, ['years', 'how long', 'how much experience', 'experience level'])) {
    return `${name} has ${profile.yearsOfExperience} years of experience as a ${profile.title}.`
  }
  if (has(t, ['company', 'companies', 'employer', 'job', 'career', 'work history', 'worked', 'role', 'experience'])) {
    const lines = experience.map((j) => `${j.role}, ${j.company} (${j.period})`)
    return `${name} has ${profile.yearsOfExperience} years of experience.\n${lines.join('\n')}`
  }
  if (has(t, ['skill', 'tech', 'stack', 'tools', 'framework', 'library', 'know', 'expert', 'react', 'typescript', 'javascript', 'css', 'animation', 'framer'])) {
    return skills.map((g) => `${g.group}: ${list(g.items)}`).join('\n')
  }
  if (has(t, ['project', 'portfolio', 'built', 'build', 'case study', 'sample'])) {
    const lines = projects.map((p) => (p.stack.length ? `${p.title} (${list(p.stack)})` : p.title))
    return `Selected projects:\n${lines.join('\n')}\nOpen the Work section for details.`
  }
  if (has(t, ['where', 'location', 'based', 'live', 'city', 'country', 'from'])) {
    return bio.location ? `${name} is based in ${bio.location}.` : `Please email ${profile.email} to ask about location.`
  }
  if (has(t, ['education', 'study', 'studied', 'degree', 'college', 'university', 'qualification', 'school', 'certif', 'course'])) {
    if (!bio.education) return `Please email ${profile.email} to ask about education.`
    return `${name}: ${bio.education}.` + (bio.certification ? ` Certification: ${bio.certification}.` : '')
  }
  if (has(t, ['speak', 'spoken', 'english', 'tamil', 'hindi', 'telugu', 'malayalam', 'kannada'])) {
    return bio.languages?.length ? `${name} speaks ${list(bio.languages)}.` : `Please email ${profile.email} to ask about languages.`
  }
  if (has(t, ['hobby', 'hobbies', 'interest', 'free time', 'outside work', 'fun'])) {
    return bio.interests?.length ? `Outside of core work, ${name} enjoys: ${list(bio.interests)}.` : `Please email ${profile.email} to ask about interests.`
  }
  if (has(t, ['who', 'about', 'introduce', 'yourself', 'what does', 'tell me', 'name'])) {
    return `${name} is a ${profile.title} with ${profile.yearsOfExperience} years of experience. ${profile.tagline}`
  }

  return `I don’t have an answer for that yet. You can ask about ${name}'s skills, projects, experience or contact details, or email ${profile.email}.`
}
