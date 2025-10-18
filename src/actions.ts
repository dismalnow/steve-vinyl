import { db } from './db'

export async function logPlay(release_id: number, source?: string, context?: string) {
  await db.plays.add({
    id: crypto.randomUUID(),
    release_id,
    played_at: new Date().toISOString(),
    source: (source as any) ?? 'Other',
    context
  })
}

export async function rateRelease(release_id: number, rating: number) {
  const now = new Date().toISOString()
  const prev = await db.meta.get(release_id)
  await db.meta.put({
    release_id,
    rating,
    album_artist: prev?.album_artist,
    tempo_bpm: prev?.tempo_bpm ?? null,
    musical_key: prev?.musical_key ?? null,
    subgenres: prev?.subgenres ?? [],
    review: prev?.review ?? null,
    tags: prev?.tags ?? [],
    updated_at: now
  })
}
