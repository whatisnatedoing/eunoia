import { Alert, Platform } from 'react-native'

/** A yes/no question that works on phones and on the web preview. */
export function confirmAsync(opts: {
  title: string
  message?: string
  confirmLabel?: string
  destructive?: boolean
}): Promise<boolean> {
  const { title, message, confirmLabel = 'OK', destructive } = opts
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(message ? `${title}\n\n${message}` : title))
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    )
  })
}

export function notify(title: string, message?: string) {
  if (Platform.OS === 'web') window.alert(message ? `${title}\n\n${message}` : title)
  else Alert.alert(title, message)
}
