import { decryptFromBase64 } from './crypto'

const API = 'https://api.discogs.com'

export type RateMeta = { remaining: number; used: number; reset: number }

export async function authHeaders(): Promise<HeadersInit> {
  const stored = localStorage.getItem('discogs_token_enc')
  const passphrase = sessionStorage.getItem('discogs_passphrase') || ''
  if (!stored || !passphrase) throw new Error('Missing token or passphrase')
  const token = await decryptFromBase64(passphrase, stored)
  return {
    'User-Agent': 'SteveCollection/1.0 +https://local',
    'Authorization': `Discogs token=${token}`
  }
}

async function withRate<T>(res: Response): Promise<{ data: T; rate: RateMeta }> {
  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`${res.status} ${res.statusText} :: ${txt}`)
  }
  const remaining = Number(res.headers.get('x-discogs-ratelimit-remaining') ?? '0')
  const used = Number(res.headers.get('x-discogs-ratelimit-used') ?? '0')
  const reset = Number(res.headers.get('x-discogs-ratelimit') ?? '60')
  const data = await res.json()
  return { data, rate: { remaining, used, reset } }
}

export async function getCollectionFolders(username: string) {
  const res = await fetch(`${API}/users/${encodeURIComponent(username)}/collection/folders`, {
    headers: await authHeaders()
  })
  return withRate<any>(res)
}

export async function getCollectionFolderReleases(username: string, folderId: number, page=1, per_page=100) {
  const res = await fetch(`${API}/users/${encodeURIComponent(username)}/collection/folders/${folderId}/releases?page=${page}&per_page=${per_page}`, {
    headers: await authHeaders()
  })
  return withRate<any>(res)
}

export async function getWantlist(username: string, page=1, per_page=100) {
  const res = await fetch(`${API}/users/${encodeURIComponent(username)}/wants?page=${page}&per_page=${per_page}`, {
    headers: await authHeaders()
  })
  return withRate<any>(res)
}

export async function getRelease(releaseId: number) {
  const res = await fetch(`${API}/releases/${releaseId}`, { headers: await authHeaders() })
  return withRate<any>(res)
}
