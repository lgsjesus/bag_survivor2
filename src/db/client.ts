import { SQLiteDatabase, openDatabaseAsync } from 'expo-sqlite'

import { applyMigrations } from './migrations'

let databasePromise: Promise<SQLiteDatabase> | null = null

async function openMigratedDatabase () {
	const database = await openDatabaseAsync('bag_survivor.db')
	await applyMigrations(database)
	return database
}

/**
 * Conexão única, entregue somente após as migrations.
 * Guarda a promise, e não a conexão, para que chamadas simultâneas esperem a
 * mesma abertura em vez de usar o banco incompleto.
 */
export function getDatabase () {
	if (!databasePromise) {
		databasePromise = openMigratedDatabase().catch((err) => {
			// uma falha não pode impedir a próxima tentativa
			databasePromise = null
			throw err
		})
	}

	return databasePromise
}
