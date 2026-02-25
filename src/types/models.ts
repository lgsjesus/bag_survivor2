export const ITEM_CATEGORIES = [
	'suprimentos',
	'primeiros_socorros_higiene',
	'vestuario',
	'equipamentos',
	'outros',
] as const

export type ItemCategory = (typeof ITEM_CATEGORIES)[number]

export interface Item {
	id: string
	name: string
	category: ItemCategory
	quantity: number
	hasExpiration: boolean
	expirationDate: string | null
	createdAt: string
	updatedAt: string
}

export interface SuggestedItem {
	id: string
	name: string
	category: ItemCategory
	source: string
	isActive: boolean
}

export interface ItemInput {
	name: string
	category: ItemCategory
	quantity: number
	hasExpiration: boolean
	expirationDate: string | null
}

export interface ItemSummary {
	total: number
	expiringSoon: number
	expired: number
}
