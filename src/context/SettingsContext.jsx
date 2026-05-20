import { createContext, useContext, useState } from 'react'

const Ctx = createContext(null)

const DEFAULTS = {
  hourlyRateUSD: 50,
  exchangeRate: 3.75,
  includeIGV: false,
  igvRate: 18,
  defaultComplexityMultiplier: 1,
  apiKey: '',
  provider: 'groq',
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem('quotify_settings') || '{}') } }
    catch { return DEFAULTS }
  })

  const updateSettings = (changes) => {
    setSettings(prev => {
      const next = { ...prev, ...changes }
      localStorage.setItem('quotify_settings', JSON.stringify(next))
      return next
    })
  }

  return <Ctx.Provider value={{ settings, updateSettings }}>{children}</Ctx.Provider>
}

export const useSettings = () => useContext(Ctx)
