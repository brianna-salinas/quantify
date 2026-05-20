import { createContext, useContext, useState } from 'react'

const Ctx = createContext(null)

export function QuotesProvider({ children }) {
  const [quotes, setQuotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('quotify_v2_quotes') || '[]') }
    catch { return [] }
  })

  const [projects, setProjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem('quotify_v2_projects') || '[]') }
    catch { return [] }
  })

  const saveQuotes = (next) => {
    setQuotes(next)
    localStorage.setItem('quotify_v2_quotes', JSON.stringify(next))
  }

  const saveProjectsState = (next) => {
    setProjects(next)
    localStorage.setItem('quotify_v2_projects', JSON.stringify(next))
  }

  const save = (q) => {
    const entry = { ...q, id: Date.now(), createdAt: new Date().toISOString() }
    const next = [entry, ...quotes]
    saveQuotes(next)
    return entry
  }

  const updateQuote = (id, patch) => {
    const next = quotes.map(q => q.id === id ? { ...q, ...patch } : q)
    saveQuotes(next)
  }

  const remove = (id) => {
    saveQuotes(quotes.filter(q => q.id !== id))
  }

  const clear = () => {
    setQuotes([])
    localStorage.removeItem('quotify_v2_quotes')
  }

  // Projects CRUD
  const addProject = (proj) => {
    const entry = {
      ...proj,
      id: proj.id || Date.now(),
      createdAt: proj.createdAt || new Date().toISOString(),
      status: proj.status || 'cotizacion', // cotizacion | activo | pausado | completado | cancelado
      startDate: proj.startDate || null,
      endDate: proj.endDate || null,
      clientName: proj.clientName || '',
      clientContact: proj.clientContact || '',
      currentPhase: proj.currentPhase || 0,
      notes: proj.notes || '',
      cost: proj.cost || proj.result?.costo_total_usd || 0,
    }
    const next = [entry, ...projects]
    saveProjectsState(next)
    return entry
  }

  const updateProject = (id, patch) => {
    const next = projects.map(p => p.id === id ? { ...p, ...patch } : p)
    saveProjectsState(next)
  }

  const removeProject = (id) => {
    saveProjectsState(projects.filter(p => p.id !== id))
  }

  const convertToProject = (quote) => {
    const proj = addProject({
      id: Date.now(),
      quoteId: quote.id,
      idea: quote.idea,
      result: quote.result,
      clientName: quote.clientName || '',
      clientContact: quote.clientContact || '',
      status: 'cotizacion',
      cost: quote.result?.costo_total_usd || 0,
    })
    return proj
  }

  return (
    <Ctx.Provider value={{
      quotes, save, updateQuote, remove, clear,
      projects, addProject, updateProject, removeProject, convertToProject,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useQuotes = () => useContext(Ctx)
