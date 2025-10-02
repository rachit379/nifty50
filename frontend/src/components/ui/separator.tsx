import * as React from 'react'

export function Separator({ orientation = 'horizontal', className = '' }: { orientation?: 'horizontal' | 'vertical'; className?: string }) {
  if (orientation === 'vertical') return <span className={`inline-block w-px bg-slate-700 ${className}`} />
  return <span className={`block h-px bg-slate-700 ${className}`} />
}
