import { ItemCategory } from '../types/models'

interface StatusColors {
	bg: string
	border: string
	text: string
}

interface CategoryColors {
	bg: string
	icon: string
}

export interface ThemeColors {
	bg: {
		base: string
		surface: string
		elevated: string
	}
	border: {
		default: string
		brand: string
	}
	text: {
		primary: string
		secondary: string
		muted: string
	}
	/** Verde: marca, seleção e progresso. */
	brand: {
		default: string
		subtle: string
		onBrand: string
	}
	/** Terracota: ação principal da tela. */
	action: {
		default: string
		pressed: string
		onAction: string
	}
	status: {
		ok: StatusColors
		soon: StatusColors
		expired: StatusColors
	}
	category: Record<ItemCategory, CategoryColors>
}

export const lightColors: ThemeColors = {
	bg: {
		base: '#F6F7F3',
		surface: '#FFFFFF',
		elevated: '#ECEFEA',
	},
	border: {
		default: '#DFE4DE',
		brand: '#A9C9B8',
	},
	text: {
		primary: '#17201B',
		secondary: '#56625B',
		muted: '#68746D',
	},
	brand: {
		default: '#1F4D3A',
		subtle: '#E3F0E8',
		onBrand: '#FFFFFF',
	},
	action: {
		default: '#C2532A',
		pressed: '#A34320',
		onAction: '#FFFFFF',
	},
	status: {
		ok: { bg: '#E2F3E8', border: '#B5DCC4', text: '#1D6B40' },
		soon: { bg: '#FDF0D5', border: '#F0D49A', text: '#855200' },
		expired: { bg: '#FCE4E0', border: '#F2BDB5', text: '#A8321F' },
	},
	category: {
		suprimentos: { bg: '#DCEBF7', icon: '#2B6A9E' },
		primeiros_socorros_higiene: { bg: '#FBDFDB', icon: '#B83E2C' },
		vestuario: { bg: '#E9E2F5', icon: '#6A4C9C' },
		equipamentos: { bg: '#FBE8CB', icon: '#A8620F' },
		outros: { bg: '#E3F0E8', icon: '#1F4D3A' },
	},
}

export const darkColors: ThemeColors = {
	bg: {
		base: '#101814',
		surface: '#1A2520',
		elevated: '#26332C',
	},
	border: {
		default: '#2F3D36',
		brand: '#3F6B56',
	},
	text: {
		primary: '#F1F5F2',
		secondary: '#A5B3AB',
		muted: '#8A9990',
	},
	brand: {
		default: '#7CC5A0',
		subtle: '#20382D',
		onBrand: '#0F1F17',
	},
	action: {
		default: '#E07A4F',
		pressed: '#C9653B',
		onAction: '#1F0E06',
	},
	status: {
		ok: { bg: '#1D3A2A', border: '#2F5C43', text: '#86D6A6' },
		soon: { bg: '#3D2F12', border: '#66501F', text: '#F3C465' },
		expired: { bg: '#43211C', border: '#6E372E', text: '#F5A294' },
	},
	category: {
		suprimentos: { bg: '#1B3346', icon: '#8CC3EE' },
		primeiros_socorros_higiene: { bg: '#43211C', icon: '#F5A294' },
		vestuario: { bg: '#32284A', icon: '#C3AEEE' },
		equipamentos: { bg: '#3D2F12', icon: '#F3C465' },
		outros: { bg: '#20382D', icon: '#7CC5A0' },
	},
}

export const spacing = {
	xs: 4,
	sm: 8,
	md: 12,
	lg: 16,
	xl: 24,
	xxl: 32,
	xxxl: 48,
} as const

export const typography = {
	xs: 12,
	sm: 14,
	base: 16,
	lg: 18,
	xl: 20,
	xxl: 24,
	xxxl: 30,
	display: 36,
} as const

export const radius = {
	sm: 8,
	md: 12,
	lg: 16,
	xl: 24,
	full: 9999,
} as const

export const shadows = {
	sm: {
		shadowColor: '#000000',
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.06,
		shadowRadius: 3,
		elevation: 2,
	},
} as const
