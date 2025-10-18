import React from 'react'
import type { ReleaseLite } from '../db'
import { logPlay, rateRelease } from '../actions'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

function Stars({ value, onChange }: { value: number, onChange: (n:number)=>void }) {
  return (
    <div className="stars" title="Rate">
      {[1,2,3,4,5].map(n => (
        <button key={n} onClick={() => onChange(n)} aria-label={`rate ${n} stars`}>
          {n <= value ? '★' : '☆'}
        </button>
      ))}
    </div>
  )
}

export default function ReleaseCard({ r }: { r: ReleaseLite }) {
  const meta = useLiveQuery(() => db.meta.get(r.id), [r.id])
  const rating = meta?.rating ?? 0

  return (
    <div className="card">
      <div style={{ display:'flex', gap:12 }}>
        {r.thumb ? <img src={r.thumb} alt="" width={80} height={80} style={{ borderRadius:8, objectFit:'cover' }}/> : null}
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:600 }}>{r.title}</div>
          <div className="muted">{r.artist}{r.year ? ` • ${r.year}` : ''}</div>
          <div style={{ display:'flex', gap:8, marginTop:6, flexWrap:'wrap' }}>
            {(r.genres ?? []).slice(0,2).map(g => <span key={g} className="badge">{g}</span>)}
            {(r.styles ?? []).slice(0,2).map(s => <span key={s} className="badge">{s}</span>)}
          </div>
        </div>
        <div>
          <Stars value={rating} onChange={(n)=>rateRelease(r.id, n)} />
          <button className="btn" onClick={() => logPlay(r.id, 'Turntable')}>Played now</button>
        </div>
      </div>
    </div>
  )
}
