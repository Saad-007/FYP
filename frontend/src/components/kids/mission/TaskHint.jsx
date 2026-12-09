import { useState, useEffect } from 'react'

// Easy: hint is open (not counted). Medium: child asks for it (counted). Hard: no hint.
export default function TaskHint({ data, onUse }) {
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(false) }, [data])

  if (!data?.hint || data.hideHint) return null
  if (data.showHints || open) {
    return <div style={{ fontSize: 12, fontWeight: 800, color: '#0F766E', textAlign: 'center' }}>💡 Hint: {data.hint}</div>
  }
  return (
    <button type="button" onClick={() => { setOpen(true); onUse() }}
      style={{ display: 'block', margin: '0 auto', background: '#FEF3C7', color: '#92400E', border: 'none', borderRadius: 99, padding: '6px 14px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
      💡 Need a hint?
    </button>
  )
}
