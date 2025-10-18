import React, { useEffect, useState } from 'react'
import { db } from '../db'
import { getCollectionFolders, getCollectionFolderReleases, getWantlist } from '../discogs'

type Progress = { step: string; page?: number; pages?: number }

export default function SyncPanel({ username, onDone }: { username: string, onDone: ()=>void }) {
  const [progress, setProgress] = useState<Progress | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function hydrate() {
    try {
      setError(null)
      setProgress({ step: 'Listing folders' })
      const { data: foldersData } = await getCollectionFolders(username)
      const folders = foldersData.folders as Array<{ id: number, name: string }>
      for (const f of folders) {
        let page = 1
        let keep = true
        while (keep) {
          setProgress({ step: `Folder ${f.name}`, page })
          const { data } = await getCollectionFolderReleases(username, f.id, page, 100)
          const rels = data.releases ?? []
          for (const item of rels) {
            const r = item.basic_information
            await db.releases.put({
              id: r.id,
              master_id: r.master_id ?? null,
              title: r.title,
              artist: (r.artists ?? []).map((a:any)=>a.name).join(', '),
              year: r.year ?? null,
              genres: r.genres ?? [],
              styles: r.styles ?? [],
              thumb: r.thumb ?? null
            })
            await db.collection.put({
              instance_id: item.instance_id,
              release_id: r.id,
              folder_id: item.folder_id,
              date_added: item.date_added
            })
          }
          keep = data.pagination?.page < data.pagination?.pages
          page++
          await new Promise(r => setTimeout(r, 1200)) // ~50/min
        }
      }
      setProgress({ step: 'Hydrating wantlist' })
      let wpage = 1, wkeep = true
      while (wkeep) {
        const { data } = await getWantlist(username, wpage, 100)
        for (const w of (data.wants ?? [])) {
          const r = w.basic_information
          await db.releases.put({
            id: r.id,
            master_id: r.master_id ?? null,
            title: r.title,
            artist: (r.artists ?? []).map((a:any)=>a.name).join(', '),
            year: r.year ?? null,
            genres: r.genres ?? [],
            styles: r.styles ?? [],
            thumb: r.thumb ?? null
          })
          await db.wantlist.put({
            id: w.id,
            release_id: r.id,
            date_added: w.date_added,
            notes: w.notes ?? undefined,
            priority: w.rating ?? undefined
          })
        }
        wkeep = data.pagination?.page < data.pagination?.pages
        wpage++
        await new Promise(r => setTimeout(r, 1200))
      }
      onDone()
    } catch (e:any) {
      setError(e.message || String(e))
    } finally {
      setProgress(null)
    }
  }

  useEffect(() => {
    hydrate()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (error) return <div className="card"><b>Sync error:</b><br/>{error}</div>
  if (progress) return <div className="card"><b>Sync:</b> {progress.step} {progress.page ? `(page ${progress.page})` : ''}</div>
  return <div className="card">Ready.</div>
}
