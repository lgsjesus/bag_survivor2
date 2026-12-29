import type { IconName } from '../components/icon'
import { ItemCategory } from '../types/models'

export const categoryLabels: Record<ItemCategory, string> = {
	suprimentos: 'Suprimentos',
	primeiros_socorros_higiene: 'Primeiros socorros e higiene',
	vestuario: 'Vestuário',
	equipamentos: 'Equipamentos',
	outros: 'Outros',
}

export const categoryIcons: Record<ItemCategory, IconName> = {
	suprimentos: 'water',
	primeiros_socorros_higiene: 'medical-bag',
	vestuario: 'tshirt-crew',
	equipamentos: 'flashlight',
	outros: 'package-variant-closed',
}
