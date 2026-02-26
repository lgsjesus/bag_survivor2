import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants, { ExecutionEnvironment } from 'expo-constants'
import * as Notifications from 'expo-notifications'

import { Item } from '../types/models'
import { isExpired, isExpiringSoon } from '../utils/item-status'
import { getTodayKey } from './items-service'

const LAST_CHECK_KEY = 'last-notification-check'
const NOTIFICATION_GUIDANCE_KEY = 'notification-guidance-shown'

export function isNotificationRuntimeSupported () {
	return Constants.executionEnvironment !== ExecutionEnvironment.StoreClient
}

export async function requestNotificationPermission () {
	if (!isNotificationRuntimeSupported()) {
		return false
	}

	const current = await Notifications.getPermissionsAsync()
	if (current.granted) {
		return true
	}

	const next = await Notifications.requestPermissionsAsync()
	return next.granted
}

export async function shouldShowNotificationPermissionGuidance () {
	const shown = await AsyncStorage.getItem(NOTIFICATION_GUIDANCE_KEY)

	if (shown === '1') {
		return false
	}

	await AsyncStorage.setItem(NOTIFICATION_GUIDANCE_KEY, '1')
	return true
}

export async function runDailyExpirationCheck (items: Item[]) {
	const today = getTodayKey()
	const last = await AsyncStorage.getItem(LAST_CHECK_KEY)

	if (last === today) {
		return
	}

	await AsyncStorage.setItem(LAST_CHECK_KEY, today)

	const expiredCount = items.filter((item) => isExpired(item)).length
	const expiringSoonCount = items.filter((item) => isExpiringSoon(item, 7)).length

	if (expiredCount === 0 && expiringSoonCount === 0) {
		return
	}

	const granted = await requestNotificationPermission()
	if (!granted) {
		return
	}

	await Notifications.scheduleNotificationAsync({
		content: {
			title: 'Mochila de Sobrevivência',
			body:
				'Existem itens vencidos ou vencendo nos próximos 7 dias. Verifique e substitua se necessário.',
		},
		trigger: null,
	})
}
