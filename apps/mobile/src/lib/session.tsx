import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'
import { confirmAsync } from './dialog'
import type { Checkin } from './patterns'
import { CloudRepo, LocalRepo, type CheckinRepo, type NewCheckin } from './repo'
import { supabase, supabaseConfigured } from './supabase'

/*
  Who is using the app, and where their check-ins live.
    loading  figuring it out
    out      not signed in, hasn't chosen "this device only"
    cloud    signed in with email; data is in Supabase
    local    using the app without an account; data stays on this device
*/
export type Status = 'loading' | 'out' | 'cloud' | 'local'

type Ctx = {
  status: Status
  email: string | null
  cloudAvailable: boolean
  items: Checkin[]
  loadingItems: boolean
  loadError: string | null
  refresh: () => Promise<void>
  add: (input: NewCheckin) => Promise<Checkin>
  remove: (id: string) => Promise<void>
  clearAll: () => Promise<void>
  startLocal: () => Promise<void>
  /** Leave device-only mode so the person can sign in. Their device data stays put. */
  leaveLocal: () => Promise<void>
  sendCode: (email: string) => Promise<string | null>
  verifyCode: (email: string, code: string) => Promise<string | null>
  signOut: () => Promise<void>
  deleteAccount: () => Promise<string | null>
}

const SessionContext = createContext<Ctx | null>(null)
const MODE_KEY = 'eunoia.mode'
const local = new LocalRepo()

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')
  const [email, setEmail] = useState<string | null>(null)
  const [items, setItems] = useState<Checkin[]>([])
  const [loadingItems, setLoadingItems] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const statusRef = useRef<Status>('loading')
  statusRef.current = status

  const repo: CheckinRepo | null = useMemo(() => {
    if (status === 'cloud' && supabase) return new CloudRepo(supabase)
    if (status === 'local') return local
    return null
  }, [status])

  /* Work out the starting state, then follow sign-in changes. */
  useEffect(() => {
    let alive = true
    ;(async () => {
      if (supabase) {
        const { data } = await supabase.auth.getSession()
        if (!alive) return
        if (data.session) {
          setEmail(data.session.user.email ?? null)
          setStatus('cloud')
          return
        }
      }
      const mode = await AsyncStorage.getItem(MODE_KEY)
      if (!alive) return
      setStatus(mode === 'local' ? 'local' : 'out')
    })()

    const sub = supabase?.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setEmail(session.user.email ?? null)
        setStatus('cloud')
      } else if (statusRef.current === 'cloud') {
        setEmail(null)
        setItems([])
        setStatus('out')
      }
    })

    // Keep the login fresh while the app is open (as Supabase recommends for React Native).
    const appSub = AppState.addEventListener('change', (s) => {
      if (!supabase) return
      if (s === 'active') supabase.auth.startAutoRefresh()
      else supabase.auth.stopAutoRefresh()
    })

    return () => {
      alive = false
      sub?.data.subscription.unsubscribe()
      appSub.remove()
    }
  }, [])

  const refresh = useCallback(async () => {
    if (!repo) return
    setLoadingItems(true)
    try {
      setItems(await repo.list())
      setLoadError(null)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Could not load your check-ins.')
    } finally {
      setLoadingItems(false)
    }
  }, [repo])

  useEffect(() => {
    if (repo) void refresh()
    else setItems([])
  }, [repo, refresh])

  const add = useCallback(
    async (input: NewCheckin) => {
      if (!repo) throw new Error('Not signed in')
      const item = await repo.add(input)
      setItems((prev) => [item, ...prev])
      return item
    },
    [repo],
  )

  const remove = useCallback(
    async (id: string) => {
      if (!repo) return
      await repo.remove(id)
      setItems((prev) => prev.filter((c) => c.id !== id))
    },
    [repo],
  )

  const clearAll = useCallback(async () => {
    if (!repo) return
    await repo.clear()
    setItems([])
  }, [repo])

  const startLocal = useCallback(async () => {
    await AsyncStorage.setItem(MODE_KEY, 'local')
    setStatus('local')
  }, [])

  const leaveLocal = useCallback(async () => {
    await AsyncStorage.removeItem(MODE_KEY)
    setStatus('out')
  }, [])

  const sendCode = useCallback(async (addr: string) => {
    if (!supabase) return 'Sign-in isn’t set up yet.'
    const { error } = await supabase.auth.signInWithOtp({ email: addr.trim(), options: { shouldCreateUser: true } })
    return error ? error.message : null
  }, [])

  const verifyCode = useCallback(async (addr: string, code: string) => {
    if (!supabase) return 'Sign-in isn’t set up yet.'
    const { error } = await supabase.auth.verifyOtp({ email: addr.trim(), token: code.trim(), type: 'email' })
    if (error) return error.message

    // If they used the app on this device before signing in, offer to bring those check-ins along.
    try {
      const mine = await local.list()
      if (mine.length) {
        const yes = await confirmAsync({
          title: 'Bring your check-ins with you?',
          message: `You have ${mine.length} check-in${mine.length === 1 ? '' : 's'} saved on this phone. Move ${mine.length === 1 ? 'it' : 'them'} to your account?`,
          confirmLabel: 'Move them',
        })
        if (yes) {
          await new CloudRepo(supabase).importMany(mine)
          await local.clear()
        }
      }
    } catch {
      // Not worth blocking sign-in over. The device copy is still there.
    }
    await AsyncStorage.removeItem(MODE_KEY)
    return null
  }, [])

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut()
    await AsyncStorage.removeItem(MODE_KEY)
    setEmail(null)
    setItems([])
    setStatus('out')
  }, [])

  const deleteAccount = useCallback(async () => {
    if (!supabase) return 'Not available.'
    const { error } = await supabase.rpc('delete_my_account')
    if (error) return error.message
    await signOut()
    return null
  }, [signOut])

  const value: Ctx = {
    status,
    email,
    cloudAvailable: supabaseConfigured,
    items,
    loadingItems,
    loadError,
    refresh,
    add,
    remove,
    clearAll,
    startLocal,
    leaveLocal,
    sendCode,
    verifyCode,
    signOut,
    deleteAccount,
  }
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): Ctx {
  const v = useContext(SessionContext)
  if (!v) throw new Error('useSession must be used inside <SessionProvider>')
  return v
}
