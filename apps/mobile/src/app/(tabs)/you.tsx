import Constants from 'expo-constants'
import { useState, type ReactNode } from 'react'
import { Platform, Pressable, Share, View } from 'react-native'
import { Card, Screen, T } from '@/components/ui'
import { confirmAsync, notify } from '@/lib/dialog'
import { useSession } from '@/lib/session'
import { radius, space } from '@/theme/tokens'
import { useTheme } from '@/theme/useTheme'

function Row({ label, hint, onPress, danger, first }: { label: string; hint?: string; onPress: () => void; danger?: boolean; first?: boolean }) {
  const { c } = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        paddingVertical: space.md,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: c.lineSoft,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <T variant="body" color={danger ? c.danger : c.ink}>
        {label}
      </T>
      {!!hint && <T variant="small" color={c.ink3} style={{ marginTop: 2 }}>{hint}</T>}
    </Pressable>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: space.xl }}>
      <T variant="label" color={useTheme().c.ink3} style={{ marginBottom: space.sm }}>{title}</T>
      {children}
    </View>
  )
}

export default function You() {
  const { c } = useTheme()
  const { status, email, items, clearAll, signOut, deleteAccount, leaveLocal } = useSession()
  const [busy, setBusy] = useState(false)
  const cloud = status === 'cloud'

  const exportData = async () => {
    const json = JSON.stringify(
      items.map((i) => ({ feeling: i.feeling, intensity: i.intensity, note: i.note, at: i.createdAt })),
      null,
      2,
    )
    if (Platform.OS === 'web') {
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'eunoia-checkins.json'
      a.click()
      URL.revokeObjectURL(url)
    } else {
      try { await Share.share({ title: 'Eunoia check-ins', message: json }) } catch { /* closed the sheet */ }
    }
  }

  const clear = async () => {
    const yes = await confirmAsync({
      title: 'Delete all check-ins?',
      message: 'This removes every check-in you’ve saved. It can’t be undone.',
      confirmLabel: 'Delete everything',
      destructive: true,
    })
    if (!yes) return
    setBusy(true)
    try { await clearAll() } catch { notify('Couldn’t delete them', 'Please try again.') }
    setBusy(false)
  }

  const removeAccount = async () => {
    const yes = await confirmAsync({
      title: 'Delete your account?',
      message: 'Your account and every check-in will be permanently deleted. This can’t be undone.',
      confirmLabel: 'Delete account',
      destructive: true,
    })
    if (!yes) return
    setBusy(true)
    const err = await deleteAccount()
    setBusy(false)
    if (err) notify('Couldn’t delete your account', err)
  }

  return (
    <Screen>
      <T variant="display">You</T>

      <Card style={{ marginTop: space.lg }}>
        <T variant="label" color={c.ink3}>Where your check-ins live</T>
        <T variant="h3" style={{ marginTop: space.xs }}>
          {cloud ? email ?? 'Your account' : 'This device only'}
        </T>
        <T variant="small" color={c.ink3} style={{ marginTop: space.xs }}>
          {cloud
            ? 'Saved to your account, so they come with you if you change phones.'
            : 'They’re stored on this phone. If you lose the phone, you lose them.'}
        </T>
        {!cloud && (
          <View style={{ marginTop: space.md }}>
          <Row label="Create an account to keep them safe" hint="You can bring these check-ins with you." onPress={() => void leaveLocal()} />
          </View>
        )}
      </Card>

      <Section title="Your data">
        <Card style={{ paddingVertical: space.xs }}>
          <Row first label="Export my check-ins" hint={`${items.length} saved`} onPress={() => void exportData()} />
          <Row label="Delete all my check-ins" onPress={() => void clear()} danger />
          {cloud && <Row label="Delete my account" hint="Removes your account and everything in it." onPress={() => void removeAccount()} danger />}
        </Card>
      </Section>

      {cloud && (
        <Section title="Account">
          <Card style={{ paddingVertical: space.xs }}>
            <Row first label="Sign out" onPress={() => void signOut()} />
          </Card>
        </Section>
      )}

      <Section title="Good to know">
        <View style={{ borderRadius: radius.lg, backgroundColor: c.paper2, padding: space.lg }}>
          <T variant="lead">Eunoia isn’t therapy, and it isn’t a doctor.</T>
          <T variant="body" color={c.ink2} style={{ marginTop: space.sm }}>
            It’s for noticing how you feel and seeing how it changes. If you’re in danger, or thinking about hurting
            yourself, please reach out to a person: someone you trust, a professional, or a crisis line where you live.
          </T>
        </View>
      </Section>

      <T variant="small" color={c.ink3} style={{ marginTop: space.xl, textAlign: 'center' }}>
        Eunoia {Constants.expoConfig?.version ?? ''} · Built by Danbury
      </T>
      {busy && <T variant="small" color={c.ink3} style={{ textAlign: 'center', marginTop: space.sm }}>One moment…</T>}
    </Screen>
  )
}
