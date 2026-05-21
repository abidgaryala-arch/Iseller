import { useState } from 'react'

const SCOPES = [
  { key: 'camera', label: 'Camera (Free Look)' },
  { key: 'tpp_noScope', label: 'TPP No Scope' },
  { key: 'fpp_noScope', label: 'FPP No Scope' },
  { key: 'redDot', label: 'Red Dot / Holo / Iron' },
  { key: 'scope2x', label: '2x Scope' },
  { key: 'scope3x', label: '3x Scope' },
  { key: 'scope4x', label: '4x Scope' },
  { key: 'scope6x', label: '6x Scope' },
  { key: 'scope8x', label: '8x Scope' },
  { key: 'scope15x', label: '15x Scope' },
]

type SensMap = Record<string, number>

const DEFAULT_SENS: SensMap = {
  camera: 50,
  tpp_noScope: 50,
  fpp_noScope: 50,
  redDot: 40,
  scope2x: 35,
  scope3x: 30,
  scope4x: 25,
  scope6x: 20,
  scope8x: 15,
  scope15x: 10,
}

// Approximate FOV multipliers per scope for eDPI conversion
const FOV_MULT: Record<string, number> = {
  camera: 1,
  tpp_noScope: 1,
  fpp_noScope: 1,
  redDot: 1,
  scope2x: 2,
  scope3x: 3,
  scope4x: 4,
  scope6x: 6,
  scope8x: 8,
  scope15x: 15,
}

function clamp(v: number) {
  return Math.min(100, Math.max(1, v))
}

function sensToEdpi(sens: number, dpi: number, scopeMult: number) {
  // eDPI = DPI * (sensitivity / 100) / scopeMult  (relative cm/360)
  return (dpi * sens) / (100 * scopeMult)
}

function edpiToSens(edpi: number, dpi: number, scopeMult: number) {
  return clamp((edpi * 100 * scopeMult) / dpi)
}

type Tab = 'configure' | 'convert' | 'edpi'

export default function PubgSensitivity() {
  const [tab, setTab] = useState<Tab>('configure')

  // Configure tab
  const [sens, setSens] = useState<SensMap>(DEFAULT_SENS)
  const [dpi, setDpi] = useState(800)

  // Convert tab
  const [fromDpi, setFromDpi] = useState(800)
  const [toDpi, setToDpi] = useState(400)
  const [fromSens, setFromSens] = useState<SensMap>(DEFAULT_SENS)
  const [converted, setConverted] = useState<SensMap | null>(null)

  // eDPI tab
  const [edpiDpi, setEdpiDpi] = useState(800)
  const [baseSens, setBaseSens] = useState(50)
  const [edpiResults, setEdpiResults] = useState<Record<string, number> | null>(null)

  function handleSensChange(key: string, val: string) {
    const n = parseFloat(val)
    if (!isNaN(n)) setSens(prev => ({ ...prev, [key]: clamp(n) }))
  }

  function handleFromSensChange(key: string, val: string) {
    const n = parseFloat(val)
    if (!isNaN(n)) setFromSens(prev => ({ ...prev, [key]: clamp(n) }))
  }

  function convertSens() {
    const result: SensMap = {}
    for (const { key } of SCOPES) {
      const edpi = sensToEdpi(fromSens[key], fromDpi, FOV_MULT[key])
      result[key] = Math.round(edpiToSens(edpi, toDpi, FOV_MULT[key]) * 10) / 10
    }
    setConverted(result)
  }

  function calcEdpi() {
    const result: Record<string, number> = {}
    for (const { key } of SCOPES) {
      result[key] = Math.round(sensToEdpi(baseSens, edpiDpi, FOV_MULT[key]) * 100) / 100
    }
    setEdpiResults(result)
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'configure', label: 'My Settings' },
    { id: 'convert', label: 'DPI Converter' },
    { id: 'edpi', label: 'eDPI Calculator' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-yellow-950 text-white">
      {/* Header */}
      <header className="border-b border-yellow-500/20 bg-black/40 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-yellow-500 flex items-center justify-center text-black font-black text-sm">
            PG
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight">PUBG Sensitivity</h1>
            <p className="text-xs text-gray-400">Calculator & Converter</p>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Tabs */}
        <div className="flex gap-1 bg-gray-900/80 p-1 rounded-xl border border-white/10">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                tab === t.id
                  ? 'bg-yellow-500 text-black shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* My Settings Tab */}
        {tab === 'configure' && (
          <div className="space-y-4">
            <DpiInput label="Your Mouse DPI" value={dpi} onChange={setDpi} />
            <div className="bg-gray-900/70 border border-white/10 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <span className="font-semibold text-sm text-gray-300">In-Game Sensitivity</span>
                <span className="text-xs text-gray-500">Range: 1–100</span>
              </div>
              <div className="divide-y divide-white/5">
                {SCOPES.map(({ key, label }) => {
                  const edpi = sensToEdpi(sens[key], dpi, FOV_MULT[key])
                  return (
                    <div key={key} className="px-4 py-3 flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{label}</div>
                        <div className="text-xs text-yellow-400/80 mt-0.5">eDPI: {edpi.toFixed(2)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={1}
                          max={100}
                          value={sens[key]}
                          onChange={e => handleSensChange(key, e.target.value)}
                          className="w-28 accent-yellow-400"
                        />
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={sens[key]}
                          onChange={e => handleSensChange(key, e.target.value)}
                          className="w-16 bg-gray-800 border border-white/10 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:border-yellow-500/50"
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-3 text-xs text-yellow-300/80">
              eDPI (effective DPI) = Mouse DPI × Sensitivity ÷ 100 ÷ Scope Multiplier. Lower eDPI on higher scopes keeps aim consistency.
            </div>
          </div>
        )}

        {/* DPI Converter Tab */}
        {tab === 'convert' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <DpiInput label="From DPI" value={fromDpi} onChange={setFromDpi} />
              <DpiInput label="To DPI" value={toDpi} onChange={setToDpi} />
            </div>
            <div className="bg-gray-900/70 border border-white/10 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10">
                <span className="font-semibold text-sm text-gray-300">Current Sensitivities (at {fromDpi} DPI)</span>
              </div>
              <div className="divide-y divide-white/5">
                {SCOPES.map(({ key, label }) => (
                  <div key={key} className="px-4 py-3 flex items-center gap-4">
                    <div className="flex-1 text-sm font-medium">{label}</div>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={fromSens[key]}
                      onChange={e => handleFromSensChange(key, e.target.value)}
                      className="w-20 bg-gray-800 border border-white/10 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:border-yellow-500/50"
                    />
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={convertSens}
              className="w-full py-3 rounded-xl bg-yellow-500 text-black font-bold hover:bg-yellow-400 transition-colors"
            >
              Convert to {toDpi} DPI →
            </button>
            {converted && (
              <div className="bg-gray-900/70 border border-yellow-500/30 rounded-2xl overflow-hidden">
                <div className="px-4 py-3 border-b border-yellow-500/20 flex items-center justify-between">
                  <span className="font-semibold text-sm text-yellow-400">Converted Sensitivities ({toDpi} DPI)</span>
                  <button
                    onClick={() => {
                      const lines = SCOPES.map(({ key, label }) => `${label}: ${converted[key]}`).join('\n')
                      navigator.clipboard?.writeText(lines)
                    }}
                    className="text-xs text-gray-400 hover:text-white border border-white/10 rounded px-2 py-0.5"
                  >
                    Copy
                  </button>
                </div>
                <div className="divide-y divide-white/5">
                  {SCOPES.map(({ key, label }) => (
                    <div key={key} className="px-4 py-3 flex items-center justify-between">
                      <span className="text-sm">{label}</span>
                      <span className="font-mono text-yellow-400 font-semibold">{converted[key]}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* eDPI Calculator Tab */}
        {tab === 'edpi' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <DpiInput label="Mouse DPI" value={edpiDpi} onChange={setEdpiDpi} />
              <div className="bg-gray-900/70 border border-white/10 rounded-xl px-4 py-3">
                <label className="text-xs text-gray-400 block mb-1">Base In-Game Sens</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={baseSens}
                  onChange={e => setBaseSens(clamp(parseFloat(e.target.value) || 1))}
                  className="w-full bg-transparent text-2xl font-bold focus:outline-none"
                />
              </div>
            </div>
            <button
              onClick={calcEdpi}
              className="w-full py-3 rounded-xl bg-yellow-500 text-black font-bold hover:bg-yellow-400 transition-colors"
            >
              Calculate eDPI
            </button>
            {edpiResults && (
              <div className="bg-gray-900/70 border border-white/10 rounded-2xl overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10">
                  <span className="font-semibold text-sm text-gray-300">eDPI per Scope</span>
                </div>
                <div className="divide-y divide-white/5">
                  {SCOPES.map(({ key, label }) => {
                    const val = edpiResults[key]
                    const pct = Math.min(100, (val / 10) * 100)
                    return (
                      <div key={key} className="px-4 py-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm">{label}</span>
                          <span className="font-mono text-yellow-400 font-semibold">{val}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-gray-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-yellow-500 to-yellow-300 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
            <div className="bg-gray-900/70 border border-white/10 rounded-xl px-4 py-3 text-xs text-gray-400 space-y-1">
              <p className="font-medium text-gray-300">What is eDPI?</p>
              <p>Effective DPI combines your hardware DPI and in-game sensitivity into a single number for easy comparison between players regardless of equipment.</p>
              <p>Most pro players use eDPI between <span className="text-yellow-400">200–800</span> for no-scope, and much lower for high-magnification scopes.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function DpiInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="bg-gray-900/70 border border-white/10 rounded-xl px-4 py-3">
      <label className="text-xs text-gray-400 block mb-1">{label}</label>
      <input
        type="number"
        min={100}
        max={32000}
        step={100}
        value={value}
        onChange={e => onChange(parseInt(e.target.value) || 800)}
        className="w-full bg-transparent text-2xl font-bold focus:outline-none"
      />
    </div>
  )
}
