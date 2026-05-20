import { useState } from 'react'

function getSettings() {
  try { return JSON.parse(localStorage.getItem('quotify_settings') || '{}') } catch { return {} }
}

const DEFAULTS = { hourlyRateUSD: 50, exchangeRate: 3.75, defaultComplexityMultiplier: 1, apiKey: '', provider: 'groq' }

const PROVIDER_MODELS = {
  groq: 'llama-3.3-70b-versatile',
  gemini: 'gemini-1.5-flash',
  openai: 'gpt-4o-mini',
}

const PROVIDER_URLS = {
  groq: 'https://api.groq.com/openai/v1/chat/completions',
  gemini: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
  openai: 'https://api.openai.com/v1/chat/completions',
}

export function useAnalyze() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const buildPrompt = (idea, settings) => {
    const s = { ...DEFAULTS, ...settings }
    return `Eres un arquitecto de software senior. Analiza esta idea y genera una cotización profesional de software.

IDEA DEL CLIENTE: "${idea}"
TARIFA BASE: $${s.hourlyRateUSD} USD/hora
MULTIPLICADOR DE COMPLEJIDAD: ${s.defaultComplexityMultiplier}x
TIPO DE CAMBIO: S/ ${s.exchangeRate} por USD

RANGOS DE REFERENCIA:
- Landing page: $300 – $2,000
- App móvil simple: $3,000 – $8,000
- App móvil compleja: $8,000 – $20,000
- E-commerce básico: $3,000 – $10,000
- E-commerce avanzado: $10,000 – $40,000
- SaaS básico: $10,000 – $40,000
- SaaS complejo: $40,000 – $120,000
- IA / Machine Learning: $30,000 – $200,000+
- ERP / CRM complejo: $50,000 – $300,000+

REGLAS IMPORTANTES:
1. costo_total_usd DEBE ser la suma exacta de todos los costo_usd en desglose_costos
2. Cada feature en features[] debe tener horas_estimadas realistas
3. El tiempo_total_semanas debe ser coherente con las horas_totales y el equipo
4. Responde SOLO con JSON válido, sin texto adicional, sin backticks

FORMATO JSON REQUERIDO:
{
  "nombre_proyecto": "string",
  "descripcion": "string",
  "tipo_proyecto": "string",
  "complejidad": "Baja|Media|Alta|Muy Alta",
  "resumen_ejecutivo": "string",
  "features": [
    {
      "nombre": "string",
      "descripcion": "string",
      "prioridad": "Esencial|Importante|Opcional",
      "horas_estimadas": 0,
      "categoria": "Frontend|Backend|Fullstack|Mobile|IA/ML|Diseño|Infraestructura|DevOps"
    }
  ],
  "tecnologias": {
    "frontend": [],
    "backend": [],
    "base_datos": [],
    "infraestructura": [],
    "herramientas": []
  },
  "fases": [
    {
      "numero": 1,
      "nombre": "string",
      "descripcion": "string",
      "semanas": 0,
      "entregables": ["string"]
    }
  ],
  "tiempo_total_semanas": 0,
  "horas_totales": 0,
  "desglose_costos": [
    {
      "rubro": "string",
      "horas": 0,
      "costo_usd": 0,
      "descripcion": "string"
    }
  ],
  "costo_total_usd": 0,
  "equipo_recomendado": [
    {
      "rol": "string",
      "horas": 0,
      "descripcion": "string"
    }
  ],
  "recomendaciones": ["string"],
  "riesgos": [
    {
      "riesgo": "string",
      "impacto": "Alto|Medio|Bajo",
      "mitigacion": "string"
    }
  ],
  "kpis_sugeridos": ["string"],
  "competidores_referencia": ["string"]
}`
  }

  const callGroqOrOpenAI = async (prompt, apiKey, provider) => {
    const url = PROVIDER_URLS[provider]
    const model = PROVIDER_MODELS[provider]
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: 'Eres un experto en arquitectura de software y presupuestos de proyectos tecnológicos. Responde SIEMPRE con JSON válido y nada más.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error?.message || `Error ${res.status}`)
    return data.choices?.[0]?.message?.content || ''
  }

  const callGemini = async (prompt, apiKey) => {
    const url = `${PROVIDER_URLS.gemini}?key=${apiKey}`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 4000 },
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error?.message || `Error ${res.status}`)
    return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
  }

  const analyze = async (idea) => {
    if (!idea?.trim()) { setError('Por favor describe la idea del proyecto.'); return null }

    const s = { ...DEFAULTS, ...getSettings() }

    if (!s.apiKey) {
      setError('Configura tu API Key en la página de Configuración primero.')
      return null
    }

    setLoading(true)
    setError('')

    try {
      const prompt = buildPrompt(idea, s)
      let text = ''

      if (s.provider === 'gemini') {
        text = await callGemini(prompt, s.apiKey)
      } else {
        text = await callGroqOrOpenAI(prompt, s.apiKey, s.provider)
      }

      // Extract JSON from response
      const match = text.match(/\{[\s\S]*\}/)
      if (!match) throw new Error('La IA no devolvió un JSON válido. Intenta de nuevo.')

      const result = JSON.parse(match[0])

      // Apply complexity multiplier
      const mult = Number(s.defaultComplexityMultiplier) || 1
      if (mult !== 1) {
        result.costo_total_usd = Math.round((result.costo_total_usd || 0) * mult)
        result.desglose_costos = result.desglose_costos?.map(d => ({
          ...d,
          costo_usd: Math.round((d.costo_usd || 0) * mult),
        }))
      }

      return result
    } catch (err) {
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        setError('No se pudo conectar con la API. Verifica tu conexión y la API Key en Configuración.')
      } else if (err.message.includes('401') || err.message.includes('Unauthorized')) {
        setError('API Key inválida o sin permisos. Verifica tu clave en Configuración.')
      } else if (err.message.includes('429')) {
        setError('Límite de requests alcanzado. Espera unos segundos e intenta de nuevo.')
      } else {
        setError(err.message)
      }
      return null
    } finally {
      setLoading(false)
    }
  }

  return { analyze, loading, error, setError }
}
