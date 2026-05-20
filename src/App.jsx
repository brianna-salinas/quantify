import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SettingsProvider } from './context/SettingsContext'
import { QuotesProvider } from './context/QuotesContext'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import NuevaCotizacion from './pages/NuevaCotizacion'
import Historial from './pages/Historial'
import Proyectos from './pages/Proyectos'
import Configuracion from './pages/Configuracion'

export default function App() {
  return (
    <SettingsProvider>
      <QuotesProvider>
        <BrowserRouter>
          <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
            <Sidebar />
            <main style={{ flex: 1, overflowY: 'auto', minWidth: 0 }}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/nueva" element={<NuevaCotizacion />} />
                <Route path="/cotizacion/:id" element={<NuevaCotizacion />} />
                <Route path="/historial" element={<Historial />} />
                <Route path="/proyectos" element={<Proyectos />} />
                <Route path="/configuracion" element={<Configuracion />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </QuotesProvider>
    </SettingsProvider>
  )
}
