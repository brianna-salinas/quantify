import { createContext, useContext, useState } from 'react'

const Ctx = createContext(null)

const LSKEY = 'quotify_pro_v3'

function loadDB() {
  try { return JSON.parse(localStorage.getItem(LSKEY) || '{"quotes":[],"projects":[]}') }
  catch { return { quotes: [], projects: [] } }
}

function saveDB(db) {
  localStorage.setItem(LSKEY, JSON.stringify(db))
}

export function QuotesProvider({ children }) {
  const [db, setDB] = useState(loadDB)

  const updateDB = (fn) => {
    setDB(prev => {
      const next = fn({ ...prev, quotes: [...prev.quotes], projects: [...prev.projects] })
      saveDB(next)
      return next
    })
  }

  // ── QUOTES ──
  const saveQuote = (idea, result) => {
    const entry = { id: Date.now(), idea, result, createdAt: new Date().toISOString() }
    updateDB(d => { d.quotes = [entry, ...d.quotes]; return d })
    return entry
  }

  const updateQuote = (id, changes) => {
    updateDB(d => {
      d.quotes = d.quotes.map(q => q.id === id ? { ...q, ...changes, updatedAt: new Date().toISOString() } : q)
      return d
    })
  }

  const removeQuote = (id) => {
    updateDB(d => {
      d.quotes = d.quotes.filter(q => q.id !== id)
      d.projects = d.projects.filter(p => p.quoteId !== id)
      return d
    })
  }

  const clearQuotes = () => updateDB(d => { d.quotes = []; d.projects = []; return d })

  // ── PROJECTS ──
  const addProject = (quoteId, form) => {
    const proj = { id: Date.now(), quoteId, createdAt: new Date().toISOString(), ...form }
    updateDB(d => { d.projects = [proj, ...d.projects]; return d })
    return proj
  }

  const updateProject = (id, changes) => {
    updateDB(d => {
      d.projects = d.projects.map(p => p.id === id ? { ...p, ...changes, updatedAt: new Date().toISOString() } : p)
      return d
    })
  }

  const removeProject = (id) => {
    updateDB(d => { d.projects = d.projects.filter(p => p.id !== id); return d })
  }

  return (
    <Ctx.Provider value={{
      quotes: db.quotes,
      projects: db.projects,
      saveQuote, updateQuote, removeQuote, clearQuotes,
      addProject, updateProject, removeProject,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useQuotes = () => useContext(Ctx)
