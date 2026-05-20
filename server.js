import 'dotenv/config'
import express from 'express'
import cors from 'cors'

const app = express()
const PORT = 3001

app.use(cors({ origin: ['http://localhost:3000', 'http://127.0.0.1:3000'] }))
app.use(express.json({ limit: '10mb' }))

// ── Groq ──────────────────────────────────────────────────────────────────────
async function callGroq(apiKey, prompt) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 4000,
      messages: [
        { role: 'system', content: 'Eres un arquitecto de software senior. Respondes ÚNICAMENTE con JSON válido, sin texto extra, sin backticks.' },
        { role: 'user', content: prompt }
      ]
    })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || `Groq error ${res.status}`)
  return data.choices?.[0]?.message?.content || ''
}

// ── Gemini ────────────────────────────────────────────────────────────────────
async function callGemini(apiKey, prompt) {
  const model = 'gemini-2.0-flash'
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 4000 }
    })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || `Gemini error ${res.status}`)
  return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

// ── OpenAI ────────────────────────────────────────────────────────────────────
async function callOpenAI(apiKey, prompt) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.7,
      max_tokens: 4000,
      messages: [
        { role: 'system', content: 'Eres un arquitecto de software senior. Respondes ÚNICAMENTE con JSON válido, sin texto extra, sin backticks.' },
        { role: 'user', content: prompt }
      ]
    })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || `OpenAI error ${res.status}`)
  return data.choices?.[0]?.message?.content || ''
}

// ── Router ────────────────────────────────────────────────────────────────────
app.post('/api/analyze', async (req, res) => {
  const { prompt, apiKey, provider } = req.body

  const key = apiKey || process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || ''

  if (!key) {
    return res.status(400).json({ error: 'No hay API key configurada. Ve a Configuración y agrega tu key.' })
  }

  try {
    let text = ''
    if (provider === 'gemini') text = await callGemini(key, prompt)
    else if (provider === 'openai') text = await callOpenAI(key, prompt)
    else text = await callGroq(key, prompt)  // groq por defecto

    res.json({ text })
  } catch (err) {
    console.error('Error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/health', (_, res) => res.json({ ok: true, message: 'Quotify backend running' }))

app.listen(PORT, () => {
  console.log(`\n✅  Quotify backend → http://localhost:${PORT}`)
  console.log(`    Soporta: Groq · Gemini · OpenAI\n`)
})
