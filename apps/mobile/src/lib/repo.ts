import AsyncStorage from '@react-native-async-storage/async-storage'
import type { SupabaseClient } from '@supabase/supabase-js'
import { isFeelingKey, type FeelingKey } from './feelings'
import type { Checkin } from './patterns'

export type NewCheckin = { feeling: FeelingKey; intensity: number; note: string | null }

/** Where check-ins live. One interface, two homes: this device, or the person's Supabase account. */
export interface CheckinRepo {
  /** Newest first. */
  list(): Promise<Checkin[]>
  add(input: NewCheckin): Promise<Checkin>
  remove(id: string): Promise<void>
  clear(): Promise<void>
}

/* ---------- This device only ---------- */

const KEY = 'eunoia.checkins.v1'

export class LocalRepo implements CheckinRepo {
  private async read(): Promise<Checkin[]> {
    try {
      const raw = await AsyncStorage.getItem(KEY)
      const parsed: unknown = raw ? JSON.parse(raw) : []
      if (!Array.isArray(parsed)) return []
      return parsed.filter(
        (c): c is Checkin => !!c && isFeelingKey(c.feeling) && typeof c.createdAt === 'string' && typeof c.intensity === 'number',
      )
    } catch {
      return []
    }
  }
  private async write(items: Checkin[]) {
    await AsyncStorage.setItem(KEY, JSON.stringify(items))
  }

  async list() {
    const items = await this.read()
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
  async add(input: NewCheckin) {
    const item: Checkin = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      feeling: input.feeling,
      intensity: input.intensity,
      note: input.note,
      createdAt: new Date().toISOString(),
    }
    await this.write([item, ...(await this.read())])
    return item
  }
  async remove(id: string) {
    await this.write((await this.read()).filter((c) => c.id !== id))
  }
  async clear() {
    await AsyncStorage.removeItem(KEY)
  }
}

/* ---------- Supabase ---------- */

type Row = { id: string; feeling: string; intensity: number; note: string | null; created_at: string }
const toCheckin = (r: Row): Checkin => ({
  id: r.id,
  feeling: r.feeling as FeelingKey,
  intensity: r.intensity,
  note: r.note,
  createdAt: r.created_at,
})

export class CloudRepo implements CheckinRepo {
  constructor(private db: SupabaseClient) {}

  async list() {
    const { data, error } = await this.db
      .from('checkins')
      .select('id, feeling, intensity, note, created_at')
      .order('created_at', { ascending: false })
      .limit(2000)
    if (error) throw error
    return (data as Row[]).filter((r) => isFeelingKey(r.feeling)).map(toCheckin)
  }
  async add(input: NewCheckin) {
    const { data, error } = await this.db
      .from('checkins')
      .insert({ feeling: input.feeling, intensity: input.intensity, note: input.note })
      .select('id, feeling, intensity, note, created_at')
      .single()
    if (error) throw error
    return toCheckin(data as Row)
  }
  async remove(id: string) {
    const { error } = await this.db.from('checkins').delete().eq('id', id)
    if (error) throw error
  }
  async clear() {
    // RLS limits this to the signed-in person's own rows.
    const { error } = await this.db.from('checkins').delete().not('id', 'is', null)
    if (error) throw error
  }
  /** Used once, to move check-ins made on this device into a new account. Keeps their original times. */
  async importMany(items: Checkin[]) {
    if (!items.length) return
    const { error } = await this.db
      .from('checkins')
      .insert(items.map((c) => ({ feeling: c.feeling, intensity: c.intensity, note: c.note, created_at: c.createdAt })))
    if (error) throw error
  }
}
