import { useState } from 'react'
import { useSettings } from '../context/SettingsContext'
import { Save, Eye, EyeOff, ExternalLink } from 'lucide-react'

const PROVIDERS = [
  {
    id: 'groq',
    name: 'Groq',
    badge: '100% GRATIS',
    badgeColor: '#22c55e',
    model: 'Llama 3.3 70B',
    description: 'Muy rápido, generoso en cuota gratuita. Recomendado.',
    link: 'https://console.groq.com',
    linkLabel: 'console.groq.com',
    placeholder: 'gsk_...',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    badge: 'GRATIS con límites',
    badgeColor: '#f59e0b',
    model: 'Gemini 2.0 Flash',
    description: 'Gratis pero puede tener límites de cuota según tu cuenta.',
    link: 'https://aistudio.google.com/app/apikey',
    linkLabel: 'aistudio.google.com',
    placeholder: 'AIza...',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    badge: 'DE PAGO',
    badgeColor: '#94a3b8',
    model: 'GPT-4o Mini',
    description: 'Requiere créditos de pago. Muy preciso.',
    link: 'https://platform.openai.com/api-keys',
    linkLabel: 'platform.openai.com',
    placeholder: 'sk-...',
  },
]

export default function Configuracion() {
  const { settings, update } = useSettings()
  const [local, setLocal] = useState({ ...settings })
  const [saved, setSaved] = useState(false)
  const [showKey, setShowKey] = useState(false)

  const set = (k, v) => { setLocal(p => ({ ...p, [k]: v })); setSaved(false) }

  const handleSave = () => {
    update(local)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const inp = {
    background: 'rgba(0,0,0,0.28)', border: '1px solid var(--border)',
    borderRadius: 8, color: 'var(--text)', padding: '10px 13px', fontSize: 13,
    outline: 'none', width: '100%', transition: 'border-color 0.15s',
  }
  const focus = e => e.target.style.borderColor = 'var(--accent)'
  const blur = e => e.target.style.borderColor = 'var(--border)'

  const Field = ({ label, hint, children }) => (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#c7d2fe', marginBottom: 5 }}>{label}</label>
      {hint && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 7, lineHeight: 1.5 }}>{hint}</div>}
      {children}
    </div>
  )

  const Card = ({ children, style = {} }) => (
    <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '22px 24px', marginBottom: 18, ...style }}>
      {children}
    </div>
  )

  const CardTitle = ({ children }) => (
    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, color: '#c7d2fe', margin: '0 0 18px' }}>{children}</h2>
  )

  const selectedProvider = PROVIDERS.find(p => p.id === local.provider) || PROVIDERS[0]

  return (
    <div style={{ padding: '28px 32px', flex: 1, maxWidth: 660 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>Configuración</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Personaliza tu empresa, tarifas y el proveedor de IA.</p>
      </div>

      {/* Company */}
      <Card>
        <CardTitle>🏢 Empresa</CardTitle>
        <Field label="Nombre de tu empresa">
          <input value={local.companyName} onChange={e => set('companyName', e.target.value)} style={inp} onFocus={focus} onBlur={blur} />
        </Field>
      </Card>

      {/* Pricing */}
      <Card>
        <CardTitle>💰 Tarifas</CardTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="Tarifa por hora (USD)">
            <input type="number" min={1} value={local.hourlyRateUSD} onChange={e => set('hourlyRateUSD', Number(e.target.value))} style={inp} onFocus={focus} onBlur={blur} />
          </Field>
          <Field label="Tipo de cambio (S/ por $)">
            <input type="number" min={1} step={0.01} value={local.exchangeRate} onChange={e => set('exchangeRate', Number(e.target.value))} style={inp} onFocus={focus} onBlur={blur} />
          </Field>
        </div>

        <Field label="Multiplicador de complejidad" hint="1.0 = precio base. 1.2 = +20% sobre el precio calculado.">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input type="range" min={0.5} max={3.0} step={0.05} value={local.defaultComplexityMultiplier}
              onChange={e => set('defaultComplexityMultiplier', Number(e.target.value))}
              style={{ flex: 1, accentColor: 'var(--accent)' }} />
            <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--accent)', minWidth: 38, textAlign: 'center' }}>
              {Number(local.defaultComplexityMultiplier).toFixed(2)}x
            </span>
          </div>
        </Field>

        <Field label="IGV / Impuesto">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 13, color: 'var(--text-soft)' }}>
              <input type="checkbox" checked={local.includeIGV} onChange={e => set('includeIGV', e.target.checked)} style={{ width: 15, height: 15, accentColor: 'var(--accent)', cursor: 'pointer' }} />
              Incluir IGV en cotizaciones
            </label>
            {local.includeIGV && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-soft)' }}>
                <input type="number" min={0} max={50} value={local.igvRate} onChange={e => set('igvRate', Number(e.target.value))} style={{ ...inp, width: 65, padding: '7px 10px' }} onFocus={focus} onBlur={blur} />
                <span>%</span>
              </div>
            )}
          </div>
        </Field>

        {/* Preview */}
        <div style={{ padding: '12px 14px', background: 'rgba(99,102,241,0.07)', borderRadius: 8, border: '1px solid rgba(99,102,241,0.13)', fontSize: 13, color: 'var(--text-soft)', lineHeight: 1.7 }}>
          💡 Ejemplo 100h: <strong style={{ color: 'var(--text)' }}>${Math.round(local.hourlyRateUSD * 100 * local.defaultComplexityMultiplier).toLocaleString()} USD</strong>
          {local.includeIGV && <> + <strong style={{ color: '#f59e0b' }}>${Math.round(local.hourlyRateUSD * 100 * local.defaultComplexityMultiplier * local.igvRate / 100)} IGV</strong></>}
          {' '}= <strong style={{ color: '#a5b4fc' }}>S/ {Math.round(local.hourlyRateUSD * 100 * local.defaultComplexityMultiplier * local.exchangeRate * (1 + (local.includeIGV ? local.igvRate / 100 : 0))).toLocaleString()}</strong>
        </div>
      </Card>

      {/* AI Provider */}
      <Card>
        <CardTitle>🤖 Proveedor de IA</CardTitle>

        {/* Provider selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
          {PROVIDERS.map(p => (
            <div key={p.id} onClick={() => set('provider', p.id)} style={{
              display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px',
              borderRadius: 10, border: `1px solid ${local.provider === p.id ? 'var(--border-accent)' : 'var(--border)'}`,
              background: local.provider === p.id ? 'rgba(99,102,241,0.1)' : 'rgba(0,0,0,0.15)',
              cursor: 'pointer', transition: 'all 0.15s',
            }}>
              <div style={{
                width: 16, height: 16, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                border: `2px solid ${local.provider === p.id ? 'var(--accent)' : 'var(--text-muted)'}`,
                background: local.provider === p.id ? 'var(--accent)' : 'transparent',
                transition: 'all 0.15s',
              }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{p.name}</span>
                  <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 20, background: p.badgeColor + '1a', border: `1px solid ${p.badgeColor}30`, color: p.badgeColor }}>{p.badge}</span>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{p.model}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{p.description}</div>
              </div>
            </div>
          ))}
        </div>

        {/* API Key input */}
        <Field
          label={`API Key — ${selectedProvider.name}`}
          hint={
            <span>
              Obtén tu key gratis en{' '}
              <a href={selectedProvider.link} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                {selectedProvider.linkLabel} <ExternalLink size={10} />
              </a>
            </span>
          }
        >
          <div style={{ position: 'relative' }}>
            <input
              type={showKey ? 'text' : 'password'}
              value={local.apiKey}
              onChange={e => set('apiKey', e.target.value)}
              placeholder={selectedProvider.placeholder}
              style={{ ...inp, paddingRight: 40 }}
              onFocus={focus} onBlur={blur}
            />
            <button onClick={() => setShowKey(!showKey)} style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2, display: 'flex' }}>
              {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </Field>
      </Card>

      <button onClick={handleSave} style={{
        width: '100%', padding: '13px', borderRadius: 10, border: 'none',
        background: saved ? 'rgba(34,197,94,0.18)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
        color: saved ? '#4ade80' : '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, transition: 'all 0.2s',
      }}>
        <Save size={15} /> {saved ? '✓ Configuración guardada' : 'Guardar cambios'}
      </button>
    </div>
  )
}
