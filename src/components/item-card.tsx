import { useMemo } from 'react'
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'

import { categoryIcons, categoryLabels } from '../constants/categories'
import {
	radius,
	shadows,
	spacing,
	ThemeColors,
	typography,
} from '../constants/theme'
import { useTheme } from '../hooks/use-theme'
import { Item } from '../types/models'
import { formatDate } from '../utils/date'
import { getItemStatus, ItemStatus } from '../utils/item-status'
import { Icon, IconName } from './icon'

const STATUS_VISUALS: Record<
	ItemStatus['label'],
	{ colorKey: keyof ThemeColors['status'], icon: IconName }
> = {
	'em-dia': { colorKey: 'ok', icon: 'check-circle' },
	vencendo: { colorKey: 'soon', icon: 'clock-alert-outline' },
	vencido: { colorKey: 'expired', icon: 'alert' },
}

interface ItemCardProps {
	item: Item
	onEdit: (item: Item) => void
	/** Sem este callback, o card não mostra a opção de excluir. */
	onDelete?: (id: string) => void
}

export function ItemCard ({ item, onEdit, onDelete }: ItemCardProps) {
	const { colors } = useTheme()
	const styles = useMemo(() => createStyles(colors), [colors])

	const status = getItemStatus(item)
	const statusVisual = STATUS_VISUALS[status.label]
	const statusColors = colors.status[statusVisual.colorKey]
	const categoryColors = colors.category[item.category]

	const quantityText =
		`${item.quantity} ${item.quantity === 1 ? 'unidade' : 'unidades'}`
	const expirationText = item.hasExpiration
		? `Validade ${formatDate(item.expirationDate)}`
		: 'Sem validade'

	const handleDelete = () => {
		Alert.alert(
			'Remover item',
			`Deseja remover "${item.name}" da sua mochila?`,
			[
				{ text: 'Cancelar', style: 'cancel' },
				{
					text: 'Remover',
					style: 'destructive',
					onPress: () => onDelete?.(item.id),
				},
			],
		)
	}

	return (
		<View style={styles.card}>
			<Pressable
				onPress={() => onEdit(item)}
				accessibilityRole='button'
				accessibilityLabel={[
					item.name,
					categoryLabels[item.category],
					quantityText,
					expirationText,
					status.text,
				].join(', ')}
				accessibilityHint='Abre a edição do item'
				style={({ pressed }) => [styles.content, pressed && styles.pressed]}
			>
				<View style={[styles.iconBox, { backgroundColor: categoryColors.bg }]}>
					<Icon
						name={categoryIcons[item.category]}
						color={categoryColors.icon}
						size={28}
					/>
				</View>

				<View style={styles.info}>
					<Text style={styles.name}>{item.name}</Text>
					<Text style={styles.details}>
						{quantityText} • {expirationText}
					</Text>
					<View style={[styles.badge, { backgroundColor: statusColors.bg }]}>
						<Icon name={statusVisual.icon} color={statusColors.text} size={14} />
						<Text style={[styles.badgeText, { color: statusColors.text }]}>
							{status.text}
						</Text>
					</View>
				</View>

				{!onDelete && (
					<Icon name='chevron-right' color={colors.text.secondary} size={24} />
				)}
			</Pressable>

			{onDelete && (
				<Pressable
					onPress={handleDelete}
					accessibilityRole='button'
					accessibilityLabel={`Excluir ${item.name}`}
					style={({ pressed }) => [
						styles.deleteButton,
						pressed && styles.pressed,
					]}
				>
					<Icon
						name='trash-can-outline'
						color={colors.text.secondary}
						size={22}
					/>
				</Pressable>
			)}
		</View>
	)
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
	card: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: spacing.md,
		borderRadius: radius.md,
		borderWidth: 1,
		borderColor: colors.border.default,
		backgroundColor: colors.bg.surface,
		...shadows.sm,
	},
	content: {
		flex: 1,
		flexDirection: 'row',
		alignItems: 'center',
		padding: spacing.md,
		gap: spacing.md,
	},
	pressed: {
		opacity: 0.6,
	},
	iconBox: {
		width: 52,
		height: 52,
		borderRadius: radius.sm,
		alignItems: 'center',
		justifyContent: 'center',
	},
	info: {
		flex: 1,
		alignItems: 'flex-start',
	},
	name: {
		fontSize: typography.base,
		fontWeight: '600',
		color: colors.text.primary,
	},
	details: {
		marginTop: 2,
		fontSize: typography.sm,
		color: colors.text.secondary,
	},
	badge: {
		flexDirection: 'row',
		alignItems: 'center',
		marginTop: spacing.sm,
		paddingHorizontal: spacing.sm,
		paddingVertical: spacing.xs,
		gap: spacing.xs,
		borderRadius: radius.full,
	},
	badgeText: {
		fontSize: typography.xs,
		fontWeight: '600',
	},
	deleteButton: {
		width: 44,
		height: 44,
		marginRight: spacing.xs,
		alignItems: 'center',
		justifyContent: 'center',
	},
})
