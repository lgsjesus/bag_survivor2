import { useMemo } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'

import { radius, spacing, ThemeColors, typography } from '../constants/theme'
import { useTheme } from '../hooks/use-theme'

interface FilterChipProps {
	label: string
	isActive: boolean
	onPress: () => void
}

export function FilterChip ({ label, isActive, onPress }: FilterChipProps) {
	const { colors } = useTheme()
	const styles = useMemo(() => createStyles(colors), [colors])

	return (
		<Pressable
			onPress={onPress}
			accessibilityRole='button'
			accessibilityLabel={label}
			accessibilityState={{ selected: isActive }}
			style={({ pressed }) => [
				styles.chip,
				isActive && styles.chipActive,
				pressed && styles.chipPressed,
			]}
		>
			<Text style={[styles.text, isActive && styles.textActive]}>{label}</Text>
		</Pressable>
	)
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
	chip: {
		minHeight: 40,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.sm,
		borderRadius: radius.full,
		borderWidth: 1,
		borderColor: colors.border.default,
		backgroundColor: colors.bg.surface,
		alignItems: 'center',
		justifyContent: 'center',
	},
	chipActive: {
		backgroundColor: colors.brand.default,
		borderColor: colors.brand.default,
	},
	chipPressed: {
		opacity: 0.8,
	},
	text: {
		fontSize: typography.sm,
		fontWeight: '500',
		color: colors.text.primary,
	},
	textActive: {
		color: colors.brand.onBrand,
		fontWeight: '600',
	},
})
