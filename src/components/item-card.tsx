import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'

import { categoryLabels } from '../constants/categories'
import { colors, radius, shadows, spacing, typography } from '../constants/theme'
import { Item } from '../types/models'
import { formatDate } from '../utils/date'
import { getItemStatus } from '../utils/item-status'

interface ItemCardProps {
	item: Item
	onEdit: (item: Item) => void
	onDelete: (id: string) => void
}

export function ItemCard ({ item, onEdit, onDelete }: ItemCardProps) {
	const status = getItemStatus(item)

	const statusTheme =
		status.label === 'vencido'
			? colors.status.expired
			: status.label === 'vencendo'
				? colors.status.soon
				: colors.status.ok

	const handleDelete = () => {
		Alert.alert(
			'Remover item',
			`Deseja remover "${item.name}" da sua mochila?`,
			[
				{ text: 'Cancelar', style: 'cancel' },
				{
					text: 'Remover',
					style: 'destructive',
					onPress: () => onDelete(item.id),
				},
			],
		)
	}

	return (
		<View style={[styles.card, { borderLeftColor: statusTheme.dot }]}>
			<View style={styles.headerRow}>
				<View style={styles.titleGroup}>
					<Text style={styles.categoryLabel}>
						{categoryLabels[item.category]}
					</Text>
					<Text style={styles.name}>{item.name}</Text>
				</View>

				<View
					style={[
						styles.badge,
						{
							backgroundColor: statusTheme.bg,
							borderColor: statusTheme.border,
						},
					]}
				>
					<View style={[styles.badgeDot, { backgroundColor: statusTheme.dot }]} />
					<Text style={[styles.badgeText, { color: statusTheme.text }]}>
						{status.text}
					</Text>
				</View>
			</View>

			<View style={styles.metricsGrid}>
				<View style={styles.metricItem}>
					<Text style={styles.metricLabel}>QUANTIDADE</Text>
					<Text style={styles.metricValue}>
						{item.quantity} {item.quantity === 1 ? 'unidade' : 'unidades'}
					</Text>
				</View>

				<View style={styles.metricDivider} />

				<View style={styles.metricItem}>
					<Text style={styles.metricLabel}>VALIDADE</Text>
					<Text
						style={[
							styles.metricValue,
							status.label === 'vencido' && { color: colors.status.expired.text },
							status.label === 'vencendo' && { color: colors.status.soon.text },
						]}
					>
						{formatDate(item.expirationDate)}
					</Text>
				</View>
			</View>

			<View style={styles.actions}>
				<Pressable
					onPress={() => onEdit(item)}
					style={({ pressed }) => [
						styles.editButton,
						pressed && styles.editButtonPressed,
					]}
				>
					<Text style={styles.editText}>Editar</Text>
				</Pressable>

				<Pressable
					onPress={handleDelete}
					style={({ pressed }) => [
						styles.deleteButton,
						pressed && styles.deleteButtonPressed,
					]}
				>
					<Text style={styles.deleteText}>Excluir</Text>
				</Pressable>
			</View>
		</View>
	)
}

const styles = StyleSheet.create({
	card: {
		backgroundColor: colors.bg.surface,
		padding: spacing.lg,
		borderRadius: radius.lg,
		borderWidth: 1,
		borderColor: colors.border.default,
		borderLeftWidth: 4,
		marginBottom: spacing.md,
		...shadows.sm,
	},
	headerRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'flex-start',
		gap: spacing.md,
	},
	titleGroup: {
		flex: 1,
	},
	categoryLabel: {
		fontSize: typography.xs,
		fontWeight: '600',
		color: colors.text.secondary,
		textTransform: 'uppercase',
		letterSpacing: 0.6,
		marginBottom: spacing.xs,
	},
	name: {
		fontSize: typography.lg,
		fontWeight: '700',
		color: colors.text.primary,
		lineHeight: 24,
	},
	badge: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
		paddingVertical: spacing.xs,
		paddingHorizontal: spacing.sm + 2,
		borderRadius: radius.full,
		borderWidth: 1,
		flexShrink: 0,
	},
	badgeDot: {
		width: 6,
		height: 6,
		borderRadius: radius.full,
	},
	badgeText: {
		fontWeight: '600',
		fontSize: typography.xs,
	},
	metricsGrid: {
		flexDirection: 'row',
		alignItems: 'center',
		backgroundColor: colors.bg.base,
		borderRadius: radius.md,
		paddingVertical: spacing.sm + 2,
		paddingHorizontal: spacing.md,
		marginTop: spacing.lg,
		borderWidth: 1,
		borderColor: colors.border.subtle,
	},
	metricItem: {
		flex: 1,
	},
	metricDivider: {
		width: 1,
		height: 28,
		backgroundColor: colors.border.default,
		marginHorizontal: spacing.md,
	},
	metricLabel: {
		fontSize: typography.xs,
		fontWeight: '600',
		color: colors.text.secondary,
		letterSpacing: 0.5,
		marginBottom: 2,
	},
	metricValue: {
		fontSize: typography.base,
		fontWeight: '600',
		color: colors.text.primary,
	},
	actions: {
		marginTop: spacing.lg,
		flexDirection: 'row',
		justifyContent: 'flex-end',
		gap: spacing.sm,
	},
	editButton: {
		flex: 1,
		minHeight: 40,
		paddingVertical: spacing.sm,
		paddingHorizontal: spacing.lg,
		borderRadius: radius.md,
		backgroundColor: colors.bg.elevated,
		alignItems: 'center',
		justifyContent: 'center',
	},
	editButtonPressed: {
		opacity: 0.8,
	},
	editText: {
		fontSize: typography.sm,
		fontWeight: '600',
		color: colors.text.primary,
	},
	deleteButton: {
		minHeight: 40,
		paddingVertical: spacing.sm,
		paddingHorizontal: spacing.lg,
		borderRadius: radius.md,
		backgroundColor: colors.danger.bg,
		borderWidth: 1,
		borderColor: colors.danger.border,
		alignItems: 'center',
		justifyContent: 'center',
	},
	deleteButtonPressed: {
		backgroundColor: colors.danger.bgPressed,
	},
	deleteText: {
		fontSize: typography.sm,
		fontWeight: '600',
		color: colors.danger.text,
	},
})
