import { router } from 'expo-router'
import { useRef, useState, type ComponentRef } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native'
import { Button, Screen, T } from '@/components/ui'
import { useSession } from '@/lib/session'
import { fonts, radius, space } from '@/theme/tokens'
import { useTheme } from '@/theme/useTheme'

const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())

export default function SignIn() {
  const { c } = useTheme()
  const { sendCode, verifyCode } = useSession()
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const codeRef = useRef<ComponentRef<typeof TextInput>>(null)

  const input = {
    minHeight: 58,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: c.line,
    backgroundColor: c.card,
    paddingHorizontal: space.lg,
    fontFamily: fonts.sans,
    fontSize: 18,
    color: c.ink,
  } as const

  const submitEmail = async () => {
    if (!looksLikeEmail(email)) return setError('That doesn’t look like an email address.')
    setBusy(true); setError(null)
    const err = await sendCode(email)
    setBusy(false)
    if (err) return setError(err)
    setStep('code')
    setTimeout(() => codeRef.current?.focus(), 50)
  }

  const submitCode = async () => {
    const digits = code.replace(/\D/g, '')
    if (digits.length < 6) return setError('Enter the code from the email.')
    setBusy(true); setError(null)
    const err = await verifyCode(email, digits)
    setBusy(false)
    // On success the session changes and the app moves on by itself.
    if (err) setError(err.toLowerCase().includes('expired') || err.toLowerCase().includes('invalid') ? 'That code didn’t work. It may have expired. You can ask for a new one.' : err)
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => (step === 'code' ? (setStep('email'), setCode(''), setError(null)) : router.back())} hitSlop={12}>
          <T variant="body" color={c.ink2}>← Back</T>
        </Pressable>

        <T variant="h1" style={{ marginTop: space.xl }}>
          {step === 'email' ? 'What’s your email?' : 'Check your email.'}
        </T>
        <T variant="body" color={c.ink2} style={{ marginTop: space.sm }}>
          {step === 'email'
            ? 'We’ll send you a code. No password to remember.'
            : `We sent a code to ${email.trim()}. It can take a minute to arrive.`}
        </T>

        <View style={{ marginTop: space.xl, gap: space.md }}>
          {step === 'email' ? (
            <TextInput
              value={email}
              onChangeText={(t) => { setEmail(t); setError(null) }}
              placeholder="you@example.com"
              placeholderTextColor={c.ink3}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              textContentType="emailAddress"
              returnKeyType="go"
              onSubmitEditing={() => void submitEmail()}
              accessibilityLabel="Email address"
              style={input}
            />
          ) : (
            <TextInput
              ref={codeRef}
              value={code}
              onChangeText={(t) => { setCode(t.replace(/[^\d]/g, '').slice(0, 10)); setError(null) }}
              placeholder="Code"
              placeholderTextColor={c.ink3}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              returnKeyType="go"
              onSubmitEditing={() => void submitCode()}
              accessibilityLabel="Sign-in code"
              style={[input, { letterSpacing: 6, textAlign: 'center', fontSize: 24 }]}
            />
          )}

          {error && (
            <T variant="small" color={c.danger} accessibilityRole="alert">
              {error}
            </T>
          )}

          <Button
            label={step === 'email' ? 'Send me a code' : 'Sign in'}
            loading={busy}
            onPress={() => void (step === 'email' ? submitEmail() : submitCode())}
          />

          {step === 'code' && (
            <Button label="Send a new code" kind="quiet" onPress={() => void submitEmail()} disabled={busy} />
          )}
        </View>
      </Screen>
    </KeyboardAvoidingView>
  )
}
