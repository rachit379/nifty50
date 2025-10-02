import * as React from 'react'

type Variant = 'default' | 'secondary' | 'destructive' | 'outline'

export function Badge({ variant = 'secondary', className = '', ...props }: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  const styles: Record<Variant, string> = {
    default: 'bg-emerald-600/90 text-white border border-emerald-500/60',
    secondary: 'bg-slate-800 text-slate-200 border border-slate-700',
    destructive: 'bg-rose-600/90 text-white border border-rose-500/60',
    outline: 'bg-transparent text-slate-200 border border-slate-600'
  }
  return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] ${styles[variant]} ${className}`} {...props} />
}
