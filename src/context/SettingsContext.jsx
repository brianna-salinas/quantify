import { createContext, useContext, useState } from 'react'

const Ctx = createContext(null)

const DEFAULTS = {
  companyName: 'Mi Empresa',
  hourlyRateUSD: 35,
  exchangeRate: 3.75,
  includeIGV: false,
  igvRate: 18,
  defaultComplexityMultiplier: 1.0,
  // AI provider settings
  provider: 'groq',       // 'groq' | 'gemini' | 'openai'
  apiKey: '',
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try {
      const s = localStorage.getItem('quotify_v2_settings')
      return s ? { ...DEFAULTS, ...JSON.parse(s) } : DEFAULTS
    } catch { return DEFAULTS }
  })

  const update = (patch) => {
    const next = { ...settings, ...patch }
    setSettings(next)
    localStorage.setItem('quotify_v2_settings', JSON.stringify(next))
  }

  return <Ctx.Provider value={{ settings, update }}>{children}</Ctx.Provider>
}

export const useSettings = () => useContext(Ctx)
