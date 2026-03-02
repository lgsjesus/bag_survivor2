import { useEffect } from 'react'
import * as Notifications from 'expo-notifications'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { HomeScreen } from './src/screens/home-screen'
import { registerNineAMBackgroundCheckTask } from './src/services/notification-task'

Notifications.setNotificationHandler({
	handleNotification: async () => ({
		shouldShowBanner: true,
		shouldShowList: true,
		shouldPlaySound: false,
		shouldSetBadge: false,
	}),
})

export default function App () {
	useEffect(() => {
		registerNineAMBackgroundCheckTask().catch(() => {
			// fluxo não bloqueante
		})

		return () => {
			Notifications.dismissAllNotificationsAsync().catch(() => {
				// fluxo não bloqueante
			})
		}
	}, [])

	return (
		<SafeAreaProvider>
			<HomeScreen />
		</SafeAreaProvider>
	)
}
