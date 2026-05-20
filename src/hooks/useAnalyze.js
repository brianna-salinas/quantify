import { useState } from 'react'
import { useSettings } from '../context/SettingsContext'

export function useAnalyze() {
  const { settings } = useSettings()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyze = async (idea) => {
    setLoading(true)
    setError('')

    const prompt = `Eres un arquitecto de software senior con 15 años de experiencia cotizando proyectos tecnológicos en Latinoamérica. Puedes cotizar CUALQUIER tipo de proyecto: landing pages, apps móviles, e-commerce, SaaS, ERPs, APIs, modelos de IA/ML, blockchain, videojuegos, automatizaciones, etc.

IDEA DEL PROYECTO:
"${idea}"

TARIFA: $${settings.hourlyRateUSD} USD/hora
MULTIPLICADOR: ${settings.defaultComplexityMultiplier}x

RANGOS DE REFERENCIA (ajusta según la idea):
- Landing page simple: $300–$2,000
- App móvil básica: $3,000–$15,000
- E-commerce estándar: $5,000–$30,000
- SaaS / plataforma web: $20,000–$100,000
- IA / ML avanzado: $50,000–$500,000
- Sistema empresarial (ERP/CRM): $30,000–$200,000

REGLAS OBLIGATORIAS:
1. costo_total_usd = suma exacta de todos los costo_usd en desglose_costos
2. horas_totales = suma exacta de todas las horas en desglose_costos
3. Aplica el multiplicador ${settings.defaultComplexityMultiplier}x a todos los costos
4. Responde SOLO con el JSON, sin texto antes ni después, sin backticks

JSON requerido:
{
  "nombre_proyecto": "string",
  "descripcion": "string (2-3 oraciones)",
  "tipo_proyecto": "string",
  "complejidad": "Baja|Media|Alta|Muy Alta",
  "resumen_ejecutivo": "string (3-4 oraciones de valor de negocio)",
  "features": [
    { "nombre": "string", "descripcion": "string", "prioridad": "Esencial|Importante|Opcional", "horas_estimadas": 0, "categoria": "Frontend|Backend|Fullstack|Mobile|IA/ML|Diseño|Infraestructura|DevOps" }
  ],
  "tecnologias": { "frontend": [], "backend": [], "base_datos": [], "infraestructura": [], "ia_ml": [], "herramientas": [] },
  "fases": [
    { "numero": 1, "nombre": "string", "descripcion": "string", "semanas": 0, "entregables": ["string"] }
  ],
  "tiempo_total_semanas": 0,
  "horas_totales": 0,
  "desglose_costos": [
    { "rubro": "string", "horas": 0, "costo_usd": 0, "descripcion": "string" }
  ],
  "costo_total_usd": 0,
  "equipo_recomendado": [
    { "rol": "string", "horas": 0, "descripcion": "string" }
  ],
  "recomendaciones": ["string"],
  "riesgos": [{ "riesgo": "string", "impacto": "Alto|Medio|Bajo", "mitigacion": "string" }],
  "kpis_sugeridos": ["string"],
  "competidores_referencia": ["string"]
}`

    try {
      const res = await fetch('http://localhost:3001/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          apiKey: settings.apiKey,
          provider: settings.provider,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`)

      const text = data.text || ''
      const match = text.match(/\{[\s\S]*\}/)
      if (!match) throw new Error('La IA no devolvió JSON válido. Intenta de nuevo.')

      const parsed = JSON.parse(match[0])

      // Apply multiplier
      const m = Number(settings.defaultComplexityMultiplier) || 1
      if (m !== 1) {
        parsed.costo_total_usd = Math.round(parsed.costo_total_usd * m)
        parsed.desglose_costos = parsed.desglose_costos?.map(d => ({
          ...d, costo_usd: Math.round(d.costo_usd * m)
        }))
      }

      setLoading(false)
      return parsed
    } catch (err) {
      const msg = err.message.includes('Failed to fetch')
        ? 'No se pudo conectar al backend. ¿Está corriendo "npm start"?'
        : err.message
      setError(msg)
      setLoading(false)
      return null
    }
  }

  return { analyze, loading, error, setError }
}
