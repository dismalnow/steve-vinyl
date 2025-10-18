import React, { useMemo, useState } from 'react'
import TokenGate from './components/TokenGate'
import SyncPanel from './components/SyncPanel'
import ReleaseCard from './components/ReleaseCard'
import { db } from './db'
import { useLiveQuery } from 'dexie-react-hooks'

type Tab = 'collection' | 'wantlist' | 'played' | 'rated'

export default function App() {
  const [readyUser, setReadyUser] = useState<string | null>(() => localStorage.getItem('discogs_username'))
  const [synced, setSynced] = useState(false)
  const [tab, setTab] = useState<Tab>('collection')

  const releases = useLiveQuery(async () => {
    // join collection with release
    const coll = await db.collection.toArray()
    const ids = new Set(coll.map(c => c.release_id))
    const list = await db.releases.bulkGet([...ids])
    return (list.filter(Boolean) as any[]).sort((a,b)=>(a.artist||'').localeCompare(b.artist||''))
  }, [synced])

  const wantReleases = useLiveQuery(async () => {
    const wants = await db.wantlist.toArray()
    const ids = new Set(wants.map(w => w.release_id))
    const list = await db.releases.bulkGet([...ids])
    return (list.filter(Boolean) as any[]).sort((a,b)=>(a.artist||'').localeCompare(b.artist||''))
  }, [synced])

  const rated = useLiveQuery(async () => {
    const metas = await db.meta.where('rating').above(0).toArray()
    const ids = metas.map(m => m.release_id)
    const list = await db.releases.bulkGet(ids)
    return list.map((r,i)=>({ r, rating: metas[i]?.rating })).filter(x=>x.r)
  }, [synced])

  if (!readyUser) return <TokenGate onReady={setReadyUser} />
  if (!synced) return <div className="container"><SyncPanel username={readyUser} onDone={()=>setSynced(true)} /></div>

  return (
    <div className="container">
      <header className="row" style={{ alignItems:'center', justifyContent:'space-between' }}>
        <h1>Steve Vinyl</h1>
        <nav className="row" style={{ gap: 8 }}>
          {(['collection','wantlist','played','rated'] as Tab[]).map(t =>
            <button key={t} className="btn" onClick={()=>setTab(t)} aria-pressed={tab===t}>
              {t.capitalize?.() || t[0].toUpperCase()+t.slice(1)}
            </button>
          )}
          <button className="btn" onClick={()=>{ indexedDB.deleteDatabase('vinyl-db'); location.reload() }}>Reset DB</button>
        </nav>
      </header>

      {tab === 'collection' && (
        <section>
          <h3>Collection</h3>
          <div className="grid">
            {(releases ?? []).map(r => <ReleaseCard key={r.id} r={r} />)}
          </div>
        </section>
      )}

      {tab === 'wantlist' && (
        <section>
          <h3>Wantlist</h3>
          <div className="grid">
            {(wantReleases ?? []).map(r => <ReleaseCard key={r.id} r={r} />)}
          </div>
        </section>
      )}

      {tab === 'rated' && (
        <section>
          <h3>Rated</h3>
          <div className="grid">
            {(rated ?? []).map(x => <ReleaseCard key={x.r.id} r={x.r as any} />)}
          </div>
        </section>
      )}
    </div>
  )
}
