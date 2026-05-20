# ⚡ Quotify Studio Pro

Sistema profesional para cotizar y gestionar proyectos de software con IA.

## 🚀 Inicio Rápido

```bash
npm install
npm run dev        # Frontend en http://localhost:5173
```

Para usar la IA (en otra terminal):
```bash
node server.js     # Backend proxy en http://localhost:3001
```

## 📋 Características

### Cotizaciones
- Generar cotizaciones con IA (Groq, Gemini, OpenAI)
- **Editar** cualquier cotización: nombre, tipo, complejidad, horas, costo, features
- Agregar o eliminar funcionalidades individualmente
- Ver historial completo con búsqueda

### Gestión de Proyectos
- Convertir cotizaciones en proyectos
- **Seguimiento en tiempo real**: semanas transcurridas, semanas restantes, alerta de retraso
- **Etapas personalizadas** con progreso visual
- Estados: Pendiente / Activo / Pausado / Finalizado / Cancelado
- Datos del cliente: nombre, contacto, fecha de inicio
- Notas internas por proyecto

### Dashboard
- Resumen de cotizaciones y proyectos activos
- Cards de proyectos activos con progreso de tiempo y etapas

## ⚙️ Configuración

1. Abre **Configuración** en la barra lateral
2. Ingresa tu API Key del proveedor elegido
3. Ajusta tarifa por hora, tipo de cambio y multiplicador

### Proveedores de IA (requieren server.js)
| Proveedor | Velocidad | Costo | Clave |
|-----------|-----------|-------|-------|
| Groq      | ⚡ Ultra rápido | Gratis | console.groq.com |
| Gemini    | 🚀 Rápido | Gratis con límite | aistudio.google.com |
| OpenAI    | 🎯 Más preciso | De pago | platform.openai.com |

## 📁 Estructura

```
src/
├── App.jsx
├── components/
│   ├── Sidebar.jsx
│   ├── Topbar.jsx
│   ├── ResultView.jsx
│   └── EditQuoteModal.jsx
├── context/
│   ├── QuotesContext.jsx    # Cotizaciones + Proyectos CRUD
│   └── SettingsContext.jsx  # Configuración global
├── hooks/
│   └── useAnalyze.js        # Lógica de llamadas a IA
└── pages/
    ├── Dashboard.jsx
    ├── NuevaCotizacion.jsx
    ├── Historial.jsx
    ├── Proyectos.jsx
    └── Configuracion.jsx
```

## 💾 Almacenamiento

Los datos se guardan en `localStorage` del navegador con la clave `quotify_pro_v3`.
