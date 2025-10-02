import * as React from 'react'

type TabsCtx = { value: string; onChange: (v: string) => void }
const Ctx = React.createContext<TabsCtx | null>(null)

export function Tabs({ value, onValueChange, className = '', children }: { value: string; onValueChange: (v: string)=>void; className?: string; children?: React.ReactNode }) {
  return <div className={className}><Ctx.Provider value={{ value, onChange: onValueChange }}>{children}</Ctx.Provider></div>
}

export function TabsList({ className = '', children }: { className?: string; children?: React.ReactNode }) {
  return <div className={`inline-flex items-center justify-center rounded-lg bg-slate-900 p-1 text-slate-400 ${className}`}>{children}</div>
}

export function TabsTrigger({ value, children }: { value: string; children?: React.ReactNode }) {
  const ctx = React.useContext(Ctx)!
  const active = ctx.value === value
  return (
    <button onClick={() => ctx.onChange(value)} className={`px-3 py-1.5 text-sm rounded-md ${active ? 'bg-slate-800 text-slate-100' : 'hover:text-slate-200'}`}>
      {children}
    </button>
  )
}
