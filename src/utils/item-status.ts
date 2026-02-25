import { Item } from '../types/models'

export interface ItemStatus {
	label: 'em-dia' | 'vencendo' | 'vencido'
	text: string
}

const DAY_IN_MS = 1000 * 60 * 60 * 24

export function isExpired (item: Item, now = new Date()) {
	if (!item.hasExpiration || !item.expirationDate) {
		return false
	}

	const expiration = new Date(item.expirationDate)
	expiration.setHours(23, 59, 59, 999)
	return expiration.getTime() < now.getTime()
}

export function isExpiringSoon (
	item: Item,
	thresholdDays = 30,
	now = new Date(),
) {
	if (!item.hasExpiration || !item.expirationDate) {
		return false
	}

	if (isExpired(item, now)) {
		return false
	}

	const expiration = new Date(item.expirationDate)
	expiration.setHours(23, 59, 59, 999)
	const diff = expiration.getTime() - now.getTime()
	const days = Math.ceil(diff / DAY_IN_MS)
	return days <= thresholdDays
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
			text: 'Próximo do vencimento',
		}
	}

	return {
		label: 'em-dia',
		text: 'Em dia',
	}
}
