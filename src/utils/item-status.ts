import { Item } from '../types/models'
import { parseISODate } from './date'

export interface ItemStatus {
	label: 'em-dia' | 'vencendo' | 'vencido'
	text: string
}

const DAY_IN_MS = 1000 * 60 * 60 * 24

/** Prazo, em dias de calendário, para considerar um item "vencendo". */
export const EXPIRING_SOON_DAYS = 7

export function isExpired (item: Item, now = new Date()) {
	if (!item.hasExpiration || !item.expirationDate) {
		return false
	}

	const expiration = parseISODate(item.expirationDate)
	expiration.setHours(23, 59, 59, 999)
	return expiration.getTime() < now.getTime()
}

/** Dias de calendário até a validade; negativo se já passou. */
export function getDaysUntilExpiration (item: Item, now = new Date()) {
	if (!item.hasExpiration || !item.expirationDate) {
		return null
	}

	const today = new Date(now)
	today.setHours(0, 0, 0, 0)

	const expiration = parseISODate(item.expirationDate)
	return Math.round((expiration.getTime() - today.getTime()) / DAY_IN_MS)
}

export function isExpiringSoon (
	item: Item,
	thresholdDays = EXPIRING_SOON_DAYS,
	now = new Date(),
) {
	if (isExpired(item, now)) {
		return false
	}

	const days = getDaysUntilExpiration(item, now)
	return days !== null && days <= thresholdDays
}

export function needsAttention (item: Item) {
	return isExpired(item) || isExpiringSoon(item)
}

function getExpiringSoonText (days: number | null) {
	if (!days) {
		return 'Vence hoje'
	}

	return days === 1 ? 'Vence em 1 dia' : `Vence em ${days} dias`
}

export function getItemStatus (item: Item): ItemStatus {
	if (isExpired(item)) {
		return {
			label: 'vencido',
			text: 'Vencido',
		}
	}

	if (isExpiringSoon(item)) {
		return {
			label: 'vencendo',
			text: getExpiringSoonText(getDaysUntilExpiration(item)),
		}
	}

	return {
		label: 'em-dia',
		text: 'Em dia',
	}
}
