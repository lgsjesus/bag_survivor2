import { ITEM_CATEGORIES, Item, ItemCategory } from '../types/models'
import { isExpired } from './item-status'

export interface Readiness {
	percent: number
	/** Categorias vazias ou só com itens vencidos. */
	missingCategories: ItemCategory[]
}

/**
 * Cobertura da mochila: cada categoria tem o mesmo peso, proporcional aos
 * itens não vencidos dela. Itens vencidos não somam nada.
 */
export function calculateReadiness (items: Item[]): Readiness {
	const missingCategories: ItemCategory[] = []
	let coverage = 0

	for (const category of ITEM_CATEGORIES) {
		const categoryItems = items.filter((item) => item.category === category)
		const validCount = categoryItems.filter((item) => !isExpired(item)).length

		if (validCount === 0) {
			missingCategories.push(category)
			continue
		}

		coverage += validCount / categoryItems.length
	}

	// A folga evita que o erro de ponto flutuante reduza 1 ponto ao truncar
	const percent = Math.floor((coverage / ITEM_CATEGORIES.length) * 100 + 1e-9)

	return { percent, missingCategories }
}
