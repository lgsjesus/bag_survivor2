import { SQLiteDatabase, openDatabaseAsync } from 'expo-sqlite'

import { applyMigrations } from './migrations'

let database: SQLiteDatabase | null = null

export async function getDatabase () {
	if (database) {
		return database
	}

	database = await openDatabaseAsync('bag_survivor.db')
	await applyMigrations(database)
	return database
}
