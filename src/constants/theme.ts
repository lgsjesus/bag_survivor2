export const colors = {
	bg: {
		base: '#0f172a', // Slate 900 - Deepest app background
		surface: '#1e293b', // Slate 800 - Cards, headers, modals
		elevated: '#334155', // Slate 700 - Secondary buttons, interactive chips
		input: '#0f172a', // Inset background for form inputs
	},
	border: {
		subtle: '#1e293b',
		default: '#334155',
		strong: '#475569',
		accent: 'rgba(132, 204, 22, 0.4)',
	},
	text: {
		primary: '#f8fafc', // Slate 50 - Off-white to avoid halation
		secondary: '#94a3b8', // Slate 400 - De-emphasized labels & metadata
		muted: '#64748b', // Slate 500 - Placeholders & subtle hints
		inverse: '#0f172a', // Dark text on bright lime primary buttons
	},
	primary: {
		default: '#84cc16', // Lime 500
		pressed: '#65a30d', // Lime 600
		text: '#a3e635', // Lime 400 - Accessible accent text on dark surfaces
		subtle: 'rgba(132, 204, 22, 0.14)',
	},
	status: {
		ok: {
			bg: 'rgba(34, 197, 94, 0.14)',
			border: 'rgba(34, 197, 94, 0.35)',
			text: '#4ade80',
			dot: '#22c55e',
		},
		soon: {
			bg: 'rgba(245, 158, 11, 0.14)',
			border: 'rgba(245, 158, 11, 0.38)',
			text: '#fbbf24',
			dot: '#f59e0b',
		},
		expired: {
			bg: 'rgba(239, 68, 68, 0.14)',
			border: 'rgba(239, 68, 68, 0.38)',
			text: '#f87171',
			dot: '#ef4444',
		},
	},
	danger: {
		bg: 'rgba(239, 68, 68, 0.12)',
		bgPressed: 'rgba(239, 68, 68, 0.22)',
		border: 'rgba(239, 68, 68, 0.3)',
		text: '#fca5a5',
	},
} as const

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
		shadowOpacity: 0.2,
		shadowRadius: 2,
		elevation: 2,
	},
	md: {
		shadowColor: '#000000',
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.3,
		shadowRadius: 6,
		elevation: 4,
	},
} as const
