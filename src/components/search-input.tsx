import { useMemo } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'

import { radius, spacing, ThemeColors, typography } from '../constants/theme'
import { useTheme } from '../hooks/use-theme'
import { Icon } from './icon'

interface SearchInputProps {
	value: string
	placeholder: string
	onChangeText: (value: string) => void
}

export function SearchInput ({
	value,
	placeholder,
	onChangeText,
}: SearchInputProps) {
	const { colors } = useTheme()
	const styles = useMemo(() => createStyles(colors), [colors])

	return (
		<View style={styles.container}>
			<Icon name='magnify' color={colors.text.secondary} size={22} />
			<TextInput
				value={value}
				onChangeText={onChangeText}
				placeholder={placeholder}
				placeholderTextColor={colors.text.muted}
				accessibilityLabel={placeholder}
				style={styles.input}
			/>
			{value.length > 0 && (
				<Pressable
					onPress={() => onChangeText('')}
					accessibilityRole='button'
					accessibilityLabel='Limpar busca'
					style={({ pressed }) => [
						styles.clearButton,
						pressed && styles.clearButtonPressed,
					]}
				>
					<Icon name='close-circle' color={colors.text.secondary} />
				</Pressable>
			)}
		</View>
	)
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
	container: {
		flexDirection: 'row',
		alignItems: 'center',
		minHeight: 48,
		paddingLeft: spacing.md,
		paddingRight: spacing.xs,
		gap: spacing.sm,
		borderRadius: radius.md,
		borderWidth: 1,
		borderColor: colors.border.default,
		backgroundColor: colors.bg.surface,
	},
	input: {
		flex: 1,
		paddingVertical: spacing.md,
		fontSize: typography.base,
		color: colors.text.primary,
	},
	clearButton: {
		width: 40,
		height: 40,
		alignItems: 'center',
		justifyContent: 'center',
	},
	clearButtonPressed: {
		opacity: 0.6,
	},
})
