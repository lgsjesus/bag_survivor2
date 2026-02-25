import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Notifications from 'expo-notifications'

import { Item } from '../types/models'
import { isExpired, isExpiringSoon } from '../utils/item-status'
import { getTodayKey } from './items-service'

const DAILY_NOTIFICATION_ID = 'daily-expiration-reminder'
const LAST_CHECK_KEY = 'last-notification-check'
const NOTIFICATION_GUIDANCE_KEY = 'notification-guidance-shown'

export async function requestNotificationPermission () {
	const current = await Notifications.getPermissionsAsync()
	if (current.granted) {
		return true
	}

	const next = await Notifications.requestPermissionsAsync()
	return next.granted
}

export async function scheduleDailyReminder () {
	const granted = await requestNotificationPermission()
	if (!granted) {
		return false
	}

	await Notifications.cancelScheduledNotificationAsync(DAILY_NOTIFICATION_ID)
	await Notifications.scheduleNotificationAsync({
		identifier: DAILY_NOTIFICATION_ID,
		content: {
			title: 'Bag Survivor 2',
			body: 'Verifique os itens da mochila e mantenha tudo em dia.',
		},
		trigger: {
			type: Notifications.SchedulableTriggerInputTypes.DAILY,
			hour: 9,
			minute: 0,
		},
	})

	return true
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
	const expiringSoonCount = items.filter((item) => isExpiringSoon(item, 30)).length

	if (expiredCount === 0 && expiringSoonCount === 0) {
		return
	}

	const granted = await requestNotificationPermission()
	if (!granted) {
		return
	}

	await Notifications.scheduleNotificationAsync({
		content: {
			title: 'Bag Survivor 2',
			body:
				'Alguns itens da sua mochila estão próximos do vencimento. Verifique e substitua se necessário.',
		},
		trigger: null,
	})
}
