import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants, { ExecutionEnvironment } from 'expo-constants'
import * as Notifications from 'expo-notifications'

import { Item } from '../types/models'
import {
	EXPIRING_SOON_DAYS,
	isExpired,
	isExpiringSoon,
} from '../utils/item-status'
import { hasReachedTimeOfDay, parseISODate, toISODate } from '../utils/date'
import { getTodayKey } from './items-service'

const LAST_NINE_AM_CHECK_KEY = 'last-notification-check-09'
const NOTIFICATION_GUIDANCE_KEY = 'notification-guidance-shown'
const SETTINGS_GUIDANCE_KEY = 'notification-settings-guidance-shown'
const SCHEDULED_ALERT_DATES_KEY = 'scheduled-alert-dates'

const ALERT_ID_PREFIX = 'expiration-alert-'
const ALERT_HOUR = 9
// O iOS mantém no máximo 64 notificações pendentes por app
const MAX_SCHEDULED_ALERTS = 30

interface AlertGroup {
	expired: Item[]
	expiringSoon: Item[]
}

export function isNotificationRuntimeSupported () {
	return Constants.executionEnvironment !== ExecutionEnvironment.StoreClient
}

async function hasNotificationPermission () {
	if (!isNotificationRuntimeSupported()) {
		return false
	}

	const current = await Notifications.getPermissionsAsync()
	return current.granted
}

export async function requestNotificationPermission () {
	if (!isNotificationRuntimeSupported()) {
		return false
	}

	if (await hasNotificationPermission()) {
		return true
	}

	const next = await Notifications.requestPermissionsAsync()
	return next.granted
}

async function shouldShowOnce (key: string) {
	const shown = await AsyncStorage.getItem(key)

	if (shown === '1') {
		return false
	}

	await AsyncStorage.setItem(key, '1')
	return true
}

export async function shouldShowNotificationPermissionGuidance () {
	return shouldShowOnce(NOTIFICATION_GUIDANCE_KEY)
}

/**
 * Solicita a permissão e informa se é preciso orientar o usuário a ativá-la
 * nas configurações do sistema (no máximo uma vez).
 */
export async function requestPermissionForAlerts () {
	if (!isNotificationRuntimeSupported()) {
		return { shouldShowSettingsGuidance: false }
	}

	const granted = await requestNotificationPermission()

	return {
		shouldShowSettingsGuidance:
			!granted && (await shouldShowOnce(SETTINGS_GUIDANCE_KEY)),
	}
}

function groupAttentionItems (items: Item[]): AlertGroup {
	return {
		expired: items.filter((item) => isExpired(item)),
		expiringSoon: items.filter((item) => isExpiringSoon(item)),
	}
}

function buildAlertBody ({ expired, expiringSoon }: AlertGroup) {
	const sentences: string[] = []

	if (expired.length === 1) {
		sentences.push(`"${expired[0].name}" está vencido.`)
	} else if (expired.length > 1) {
		sentences.push(`${expired.length} itens estão vencidos.`)
	}

	if (expiringSoon.length === 1) {
		sentences.push(`"${expiringSoon[0].name}" está perto do vencimento.`)
	} else if (expiringSoon.length > 1) {
		sentences.push(`${expiringSoon.length} itens estão perto do vencimento.`)
	}

	sentences.push('Verifique e substitua se necessário.')
	return sentences.join(' ')
}

function buildAlertContent (group: AlertGroup) {
	return {
		title: 'Mochila de Sobrevivência',
		body: buildAlertBody(group),
	}
}

async function notifyNow (group: AlertGroup) {
	await Notifications.scheduleNotificationAsync({
		content: buildAlertContent(group),
		trigger: null,
	})
}

/** Agrupa os itens pelo dia em que cada aviso deve chegar. */
function groupItemsByAlertDate (items: Item[]) {
	const groups = new Map<string, AlertGroup>()

	const addItem = (item: Item, dayOffset: number, key: keyof AlertGroup) => {
		const date = parseISODate(item.expirationDate as string)
		date.setDate(date.getDate() + dayOffset)

		const dateKey = toISODate(date)
		const group = groups.get(dateKey) ?? { expired: [], expiringSoon: [] }
		group[key].push(item)
		groups.set(dateKey, group)
	}

	for (const item of items) {
		if (!item.hasExpiration || !item.expirationDate) {
			continue
		}

		addItem(item, -EXPIRING_SOON_DAYS, 'expiringSoon')
		addItem(item, 1, 'expired')
	}

	return groups
}

async function getScheduledAlertDates (): Promise<string[]> {
	const stored = await AsyncStorage.getItem(SCHEDULED_ALERT_DATES_KEY)
	return stored ? JSON.parse(stored) : []
}

async function rebuildScheduledAlerts (items: Item[]) {
	const today = getTodayKey()
	const previousDates = await getScheduledAlertDates()
	// O aviso de hoje já entregue continua contando, para não ser repetido
	const dates =
		hasReachedTimeOfDay(ALERT_HOUR, 0) && previousDates.includes(today)
			? [today]
			: []

	const pending = await Notifications.getAllScheduledNotificationsAsync()
	for (const { identifier } of pending) {
		if (identifier.startsWith(ALERT_ID_PREFIX)) {
			await Notifications.cancelScheduledNotificationAsync(identifier)
		}
	}

	if (await hasNotificationPermission()) {
		const now = Date.now()
		const upcoming = [...groupItemsByAlertDate(items)]
			.map(([dateKey, group]) => {
				const date = parseISODate(dateKey)
				date.setHours(ALERT_HOUR, 0, 0, 0)
				return { dateKey, date, group }
			})
			.filter(({ date }) => date.getTime() > now)
			.sort((a, b) => a.date.getTime() - b.date.getTime())
			.slice(0, MAX_SCHEDULED_ALERTS)

		for (const { dateKey, date, group } of upcoming) {
			await Notifications.scheduleNotificationAsync({
				identifier: `${ALERT_ID_PREFIX}${dateKey}`,
				content: buildAlertContent(group),
				trigger: {
					type: Notifications.SchedulableTriggerInputTypes.DATE,
					date,
				},
			})
			dates.push(dateKey)
		}
	}

	await AsyncStorage.setItem(SCHEDULED_ALERT_DATES_KEY, JSON.stringify(dates))
}

let syncQueue: Promise<void> = Promise.resolve()

/**
 * Refaz a agenda de avisos no sistema, que os entrega com o app fechado.
 * As chamadas são enfileiradas: em paralelo, uma apagaria os avisos da outra.
 */
export function syncScheduledAlerts (items: Item[]) {
	if (!isNotificationRuntimeSupported()) {
		return Promise.resolve()
	}

	const run = syncQueue.then(() => rebuildScheduledAlerts(items))
	syncQueue = run.catch(() => {
		// uma falha não pode travar as próximas sincronizações
	})

	return run
}

export async function checkAndNotifyAtOpen (items: Item[]) {
	// Itens ainda longe do vencimento também dependem da permissão, que é
	// exigida para os avisos agendados
	if (!items.some((item) => item.hasExpiration)) {
		return false
	}

	if (!(await requestNotificationPermission())) {
		return false
	}

	const group = groupAttentionItems(items)
	if (group.expired.length === 0 && group.expiringSoon.length === 0) {
		return false
	}

	await notifyNow(group)
	return true
}

export async function checkAndNotifyAtNineAM (items: Item[]) {
	if (!hasReachedTimeOfDay(ALERT_HOUR, 0)) {
		return false
	}

	const today = getTodayKey()
	const last = await AsyncStorage.getItem(LAST_NINE_AM_CHECK_KEY)

	if (last === today) {
		return false
	}

	// Em segundo plano não há como solicitar a permissão. Sem ela, o dia não é
	// marcado, para o aviso ainda sair se for ativada mais tarde.
	if (!(await hasNotificationPermission())) {
		return false
	}

	const group = groupAttentionItems(items)
	const hasAttentionItems =
		group.expired.length > 0 || group.expiringSoon.length > 0
	const scheduledDates = await getScheduledAlertDates()
	const shouldNotify = hasAttentionItems && !scheduledDates.includes(today)

	if (shouldNotify) {
		await notifyNow(group)
	}

	await AsyncStorage.setItem(LAST_NINE_AM_CHECK_KEY, today)
	return shouldNotify
}
