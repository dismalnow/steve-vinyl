import Dexie, { Table } from 'dexie'

export interface ReleaseLite {
  id: number
  master_id?: number | null
  title: string
  artist: string
  year?: number | null
  genres?: string[]
  styles?: string[]
  thumb?: string | null
}

export interface CollectionInstance {
  instance_id: number
  release_id: number
  folder_id: number
  date_added: string
  notes?: string
}

export interface WantlistItem {
  id: number
  release_id: number
  date_added: string
  notes?: string
  priority?: number
}

export interface Play {
  id: string
  release_id: number
  played_at: string
  source?: 'Traktor' | 'Ableton' | 'Turntable' | 'Other'
  context?: string
}

export interface UserMeta {
  release_id: number
  album_artist?: string
  tempo_bpm?: number | null
  musical_key?: string | null
  subgenres?: string[]
  rating?: number | null
  review?: string | null
  tags?: string[]
  updated_at: string
}

export class VinylDB extends Dexie {
  releases!: Table<ReleaseLite, number>
  collection!: Table<CollectionInstance, number>
  wantlist!: Table<WantlistItem, number>
  plays!: Table<Play, string>
  meta!: Table<UserMeta, number>

  constructor() {
    super('vinyl-db')
    this.version(1).stores({
      releases: 'id, title, artist, year',
      collection: 'instance_id, release_id, folder_id, date_added',
      wantlist: 'id, release_id, date_added',
      plays: 'id, release_id, played_at',
      meta: 'release_id, updated_at'
    })
  }
}

export const db = new VinylDB()
