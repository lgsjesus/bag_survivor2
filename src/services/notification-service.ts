import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants, { ExecutionEnvironment } from 'expo-constants'
import * as Notifications from 'expo-notifications'

import { Item } from '../types/models'
import { isExpired, isExpiringSoon } from '../utils/item-status'
import { hasReachedTimeOfDay } from '../utils/date'
import { getTodayKey } from './items-service'

const LAST_NINE_AM_CHECK_KEY = 'last-notification-check-09'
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

function countAttentionItems (items: Item[]) {
	const expiredCount = items.filter((item) => isExpired(item)).length
	const expiringSoonCount = items.filter((item) => isExpiringSoon(item, 7)).length

	return {
		expiredCount,
		expiringSoonCount,
	}
}

async function notifyAttentionItems () {
	const granted = await requestNotificationPermission()
	if (!granted) {
		return false
	}

	await Notifications.scheduleNotificationAsync({
		content: {
			title: 'Mochila de Sobrevivência',
			body:
				'Existem itens vencidos ou vencendo nos próximos 7 dias. Verifique e substitua se necessário.',
		},
		trigger: null,
	})

	return true
}

export async function checkAndNotifyAtOpen (items: Item[]) {
	const { expiredCount, expiringSoonCount } = countAttentionItems(items)

	if (expiredCount === 0 && expiringSoonCount === 0) {
		return false
	}

	return notifyAttentionItems()
}

export async function checkAndNotifyAtNineAM (items: Item[]) {
	if (!hasReachedTimeOfDay(9, 0)) {
		return false
	}

	const today = getTodayKey()
	const last = await AsyncStorage.getItem(LAST_NINE_AM_CHECK_KEY)

	if (last === today) {
		return false
	}

	const { expiredCount, expiringSoonCount } = countAttentionItems(items)
	let didNotify = false

	if (expiredCount > 0 || expiringSoonCount > 0) {
		didNotify = await notifyAttentionItems()
	}

	await AsyncStorage.setItem(LAST_NINE_AM_CHECK_KEY, today)
	return didNotify
}
