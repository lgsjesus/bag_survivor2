import { useEffect } from 'react'
import * as Notifications from 'expo-notifications'

import { HomeScreen } from './src/screens/home-screen'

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
		return () => {
			Notifications.dismissAllNotificationsAsync().catch(() => {
				// fluxo não bloqueante
			})
		}
	}, [])

	return <HomeScreen />
}
