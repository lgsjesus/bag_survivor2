import { getDatabase } from '../db/client'
import { createId } from '../utils/id'
import { isTodayOrFuture } from '../utils/date'
import {
	Item,
	ItemInput,
	ItemSummary,
	SuggestedItem,
} from '../types/models'
import { isExpired, isExpiringSoon } from '../utils/item-status'

interface ItemRow {
	id: string
	name: string
	category: Item['category']
	quantity: number
	has_expiration: number
	expiration_date: string | null
	created_at: string
	updated_at: string
}

interface SuggestedItemRow {
	id: string
	name: string
	category: SuggestedItem['category']
	source: string
	is_active: number
}

function mapRowToItem (row: ItemRow): Item {
	return {
		id: row.id,
		name: row.name,
		category: row.category,
		quantity: row.quantity,
		hasExpiration: row.has_expiration === 1,
		expirationDate: row.expiration_date,
		createdAt: row.created_at,
		updatedAt: row.updated_at,
	}
}

function validateInput (input: ItemInput) {
	if (!input.name.trim()) {
		throw new Error('Nome do item é obrigatório')
	}

	if (input.quantity <= 0 || !Number.isInteger(input.quantity)) {
		throw new Error('Quantidade deve ser um inteiro maior que zero')
	}

	if (input.hasExpiration) {
		if (!input.expirationDate) {
			throw new Error('Data de validade é obrigatória para esse item')
		}

		if (!isTodayOrFuture(input.expirationDate)) {
			throw new Error('Data de validade deve ser hoje ou no futuro')
		}
	}
}

export async function listItems () {
	const db = await getDatabase()
	const rows = await db.getAllAsync<ItemRow>(
		`SELECT * FROM items ORDER BY updated_at DESC`,
	)
	return rows.map(mapRowToItem)
}

export async function listSuggestedItems (search = '') {
	const db = await getDatabase()
	const term = `%${search.trim().toLowerCase()}%`
	const rows = await db.getAllAsync<SuggestedItemRow>(
		`SELECT * FROM suggested_items
		 WHERE is_active = 1
		 AND LOWER(name) LIKE ?
		 ORDER BY name ASC`,
		term,
	)

	return rows.map((row) => ({
		id: row.id,
		name: row.name,
		category: row.category,
		source: row.source,
		isActive: row.is_active === 1,
	}))
}

export async function createOrUpdateItem (input: ItemInput) {
	validateInput(input)
	const db = await getDatabase()
	const normalizedName = input.name.trim()
	const now = new Date().toISOString()

	const existing = await db.getFirstAsync<ItemRow>(
		`SELECT * FROM items WHERE LOWER(name) = LOWER(?) AND category = ?`,
		normalizedName,
		input.category,
	)

	if (existing) {
		await db.runAsync(
			`UPDATE items
			 SET quantity = ?,
			 has_expiration = ?,
			 expiration_date = ?,
			 updated_at = ?
			 WHERE id = ?`,
			input.quantity,
			input.hasExpiration ? 1 : 0,
			input.hasExpiration ? input.expirationDate : null,
			now,
			existing.id,
		)

		return existing.id
	}

	const id = createId()
	await db.runAsync(
		`INSERT INTO items (
			id,
			name,
			category,
			quantity,
			has_expiration,
			expiration_date,
			created_at,
			updated_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		id,
		normalizedName,
		input.category,
		input.quantity,
		input.hasExpiration ? 1 : 0,
		input.hasExpiration ? input.expirationDate : null,
		now,
		now,
	)

	return id
}

export async function updateItemById (id: string, input: ItemInput) {
	validateInput(input)
	const db = await getDatabase()
	const now = new Date().toISOString()

	await db.runAsync(
		`UPDATE items
		 SET name = ?,
		 category = ?,
		 quantity = ?,
		 has_expiration = ?,
		 expiration_date = ?,
		 updated_at = ?
		 WHERE id = ?`,
		input.name.trim(),
		input.category,
		input.quantity,
		input.hasExpiration ? 1 : 0,
		input.hasExpiration ? input.expirationDate : null,
		now,
		id,
	)
}

export async function deleteItemById (id: string) {
	const db = await getDatabase()
	await db.runAsync('DELETE FROM items WHERE id = ?', id)
}

export function buildSummary (items: Item[]): ItemSummary {
	let expiringSoon = 0
	let expired = 0

	for (const item of items) {
		if (isExpired(item)) {
			expired += 1
			continue
		}

		if (isExpiringSoon(item, 7)) {
			expiringSoon += 1
		}
	}

	return {
		total: items.length,
		expiringSoon,
		expired,
	}
}

export function getTodayKey () {
	const now = new Date()
	const year = now.getFullYear()
	const month = String(now.getMonth() + 1).padStart(2, '0')
	const day = String(now.getDate()).padStart(2, '0')

	return `${year}-${month}-${day}`
}
