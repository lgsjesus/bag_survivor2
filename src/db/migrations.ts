import { SQLiteDatabase } from 'expo-sqlite'

import { createId } from '../utils/id'
import { ItemCategory } from '../types/models'

interface SuggestedSeed {
	name: string
	category: ItemCategory
}

const suggestedSeed: SuggestedSeed[] = [
	{ name: 'Água', category: 'suprimentos' },
	{
		name: 'Hipoclorito de sódio (para purificar a água)',
		category: 'suprimentos',
	},
	{ name: 'Milho em conserva', category: 'suprimentos' },
	{ name: 'Atum ou sardinha', category: 'suprimentos' },
	{ name: 'Barras de cereal', category: 'suprimentos' },
	{ name: 'Amendoim ou castanhas', category: 'suprimentos' },
	{ name: 'Açúcar', category: 'suprimentos' },
	{ name: 'Sal', category: 'suprimentos' },
	{ name: 'Sabonete', category: 'primeiros_socorros_higiene' },
	{ name: 'Escova de dente', category: 'primeiros_socorros_higiene' },
	{ name: 'Creme dental', category: 'primeiros_socorros_higiene' },
	{ name: 'Absorvente', category: 'primeiros_socorros_higiene' },
	{ name: 'Papel higiênico', category: 'primeiros_socorros_higiene' },
	{ name: 'Álcool em gel', category: 'primeiros_socorros_higiene' },
	{ name: 'Colírio', category: 'primeiros_socorros_higiene' },
	{ name: 'Repelente', category: 'primeiros_socorros_higiene' },
	{ name: 'Protetor solar', category: 'primeiros_socorros_higiene' },
	{
		name: 'Atadura adesiva para pequenos curativos',
		category: 'primeiros_socorros_higiene',
	},
	{
		name: 'Atadura de crepom (para enfaixar ferimentos maiores)',
		category: 'primeiros_socorros_higiene',
	},
	{ name: 'Camiseta de manga longa', category: 'vestuario' },
	{ name: 'Calça', category: 'vestuario' },
	{ name: 'Roupa íntima', category: 'vestuario' },
	{ name: 'Tênis ou sapato', category: 'vestuario' },
	{ name: 'Meias', category: 'vestuario' },
	{ name: 'Apito', category: 'equipamentos' },
	{ name: 'Lanterna', category: 'equipamentos' },
	{ name: 'Canivete simples', category: 'equipamentos' },
	{
		name: 'Isqueiro ou caixa de fósforos',
		category: 'equipamentos',
	},
	{ name: 'Corda fina simples', category: 'equipamentos' },
	{ name: 'Máscara descartável (N95)', category: 'equipamentos' },
	{ name: 'Luvas', category: 'equipamentos' },
	{ name: 'Manta simples', category: 'equipamentos' },
	{ name: 'Talheres e abridor de latas', category: 'equipamentos' },
	{
		name: 'Saco plástico com zip (impermeável)',
		category: 'equipamentos',
	},
	{ name: 'Bíblia', category: 'outros' },
	{
		name: 'Papel, lápis, livros e brinquedos para as crianças',
		category: 'outros',
	},
	{ name: 'Dinheiro', category: 'outros' },
	{ name: 'Receitas médicas', category: 'outros' },
	{ name: 'Receita de soro caseiro', category: 'outros' },
	{ name: 'Remédio de uso contínuo para 2 dias', category: 'outros' },
	{ name: 'Documentos pessoais (RG / CPF / CNH)', category: 'outros' },
	{ name: 'Lista de contatos pessoal para emergências', category: 'outros' },
	{ name: 'Cartão Diretivas Antecipadas (dpa)', category: 'outros' },
]

async function migrationV1 (db: SQLiteDatabase) {
	await db.execAsync(`
		CREATE TABLE IF NOT EXISTS items (
			id TEXT PRIMARY KEY NOT NULL,
			name TEXT NOT NULL,
			category TEXT NOT NULL,
			quantity INTEGER NOT NULL,
			has_expiration INTEGER NOT NULL,
			expiration_date TEXT,
			created_at TEXT NOT NULL,
			updated_at TEXT NOT NULL,
			UNIQUE(name, category)
		);

		CREATE TABLE IF NOT EXISTS suggested_items (
			id TEXT PRIMARY KEY NOT NULL,
			name TEXT NOT NULL,
			category TEXT NOT NULL,
			source TEXT NOT NULL,
			is_active INTEGER NOT NULL DEFAULT 1
		);
	`)

	for (const item of suggestedSeed) {
		await db.runAsync(
			`INSERT INTO suggested_items (
				id,
				name,
				category,
				source,
				is_active
			) VALUES (?, ?, ?, ?, 1)`,
			createId(),
			item.name,
			item.category,
			'pdf_2021_v1',
		)
	}
}

export async function applyMigrations (db: SQLiteDatabase) {
	await db.execAsync(`
		CREATE TABLE IF NOT EXISTS schema_migrations (
			version INTEGER PRIMARY KEY NOT NULL
		);
	`)

	const current = await db.getFirstAsync<{ version: number }>(
		'SELECT MAX(version) as version FROM schema_migrations',
	)

	const currentVersion = current?.version ?? 0

	if (currentVersion < 1) {
		await migrationV1(db)
		await db.runAsync('INSERT INTO schema_migrations (version) VALUES (1)')
	}
}
