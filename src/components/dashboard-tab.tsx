import { useMemo } from 'react'
import {
	Image,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from 'react-native'

import { categoryLabels } from '../constants/categories'
import {
	radius,
	shadows,
	spacing,
	ThemeColors,
	typography,
} from '../constants/theme'
import { useTheme } from '../hooks/use-theme'
import { buildSummary } from '../services/items-service'
import { Item } from '../types/models'
import { needsAttention } from '../utils/item-status'
import { calculateReadiness } from '../utils/readiness'
import { Icon } from './icon'
import { ItemCard } from './item-card'
import { ProgressRing } from './progress-ring'

const MAX_ATTENTION_ITEMS = 5

interface DashboardTabProps {
	items: Item[]
	onCreate: () => void
	onEdit: (item: Item) => void
	onShowAttention: () => void
	onShowAll: () => void
}

export function DashboardTab ({
	items,
	onCreate,
	onEdit,
	onShowAttention,
	onShowAll,
}: DashboardTabProps) {
	const { colors } = useTheme()
	const styles = useMemo(() => createStyles(colors), [colors])

	const summary = useMemo(() => buildSummary(items), [items])
	const readiness = useMemo(() => calculateReadiness(items), [items])
	// Pela data, os vencidos já ficam antes dos que ainda vão vencer
	const attentionItems = useMemo(() => {
		return items
			.filter(needsAttention)
			.sort((a, b) =>
				(a.expirationDate ?? '').localeCompare(b.expirationDate ?? ''),
			)
	}, [items])

	const pendingTexts: string[] = []
	if (readiness.missingCategories.length > 0) {
		const names = readiness.missingCategories.map(
			(category) => categoryLabels[category],
		)
		pendingTexts.push(`Falta: ${names.join(', ')}`)
	}
	if (summary.expired > 0) {
		pendingTexts.push(
			summary.expired === 1
				? '1 item vencido'
				: `${summary.expired} itens vencidos`,
		)
	}

	const stats = [
		{
			label: 'Total',
			value: summary.total,
			color: colors.brand.default,
			hint: 'Mostra todos os itens',
			onPress: onShowAll,
		},
		{
			label: 'Vencendo',
			value: summary.expiringSoon,
			color: summary.expiringSoon > 0
				? colors.status.soon.text
				: colors.brand.default,
			hint: 'Mostra os itens que precisam de atenção',
			onPress: onShowAttention,
		},
		{
			label: 'Vencidos',
			value: summary.expired,
			color: summary.expired > 0
				? colors.status.expired.text
				: colors.brand.default,
			hint: 'Mostra os itens que precisam de atenção',
			onPress: onShowAttention,
		},
	]

	const isEmpty = items.length === 0

	return (
		<ScrollView contentContainerStyle={styles.content}>
			<View style={styles.header}>
				<Image
					source={require('../../assets/icon.png')}
					style={styles.headerIcon}
				/>
				<Text accessibilityRole='header' style={styles.headerTitle}>
					Mochila de Emergência
				</Text>
			</View>

			{isEmpty ? (
				<View style={[styles.card, styles.emptyCard]}>
					<View style={styles.emptyIcon}>
						<Icon
							name='bag-personal-outline'
							color={colors.brand.default}
							size={40}
						/>
					</View>
					<Text style={styles.emptyTitle}>Sua mochila está vazia</Text>
					<Text style={styles.emptyText}>
						Cadastre água, alimentos e itens de primeiros socorros para
						acompanhar as datas de validade.
					</Text>
				</View>
			) : (
				<View style={styles.card}>
					<Text accessibilityRole='header' style={styles.cardTitle}>
						Painel da Mochila
					</Text>
					<View style={styles.ringWrap}>
						<ProgressRing percent={readiness.percent} label='pronta' />
					</View>
					<Text style={styles.panelText}>
						{summary.total - summary.expired} de {summary.total}{' '}
						{summary.total === 1 ? 'item' : 'itens'} dentro da validade
						{summary.expiringSoon > 0 && ` • ${summary.expiringSoon} vencendo`}
					</Text>
					{pendingTexts.length > 0 && (
						<Text style={styles.pendingText}>{pendingTexts.join(' • ')}</Text>
					)}
				</View>
			)}

			<Pressable
				onPress={onCreate}
				accessibilityRole='button'
				style={({ pressed }) => [
					styles.actionButton,
					pressed && styles.actionButtonPressed,
				]}
			>
				<Icon name='plus' color={colors.action.onAction} size={22} />
				<Text style={styles.actionButtonText}>
					{isEmpty ? 'Cadastrar Primeiro Item' : 'Adicionar Item'}
				</Text>
			</Pressable>

			{!isEmpty && (
				<>
					<View style={[styles.card, styles.statsCard]}>
						{stats.map((stat, index) => (
							<Pressable
								key={stat.label}
								onPress={stat.onPress}
								accessibilityRole='button'
								accessibilityLabel={`${stat.label}: ${stat.value}`}
								accessibilityHint={stat.hint}
								style={({ pressed }) => [
									styles.stat,
									index > 0 && styles.statDivider,
									pressed && styles.pressed,
								]}
							>
								<Text style={styles.statLabel}>{stat.label}</Text>
								<Text style={[styles.statValue, { color: stat.color }]}>
									{stat.value}
								</Text>
							</Pressable>
						))}
					</View>

					<View style={styles.sectionHeader}>
						<Text accessibilityRole='header' style={styles.sectionTitle}>
							Precisam de atenção
						</Text>
						{attentionItems.length > 0 && (
							<Pressable
								onPress={onShowAttention}
								accessibilityRole='button'
								accessibilityLabel='Ver todos os itens que precisam de atenção'
								style={({ pressed }) => [
									styles.linkButton,
									pressed && styles.pressed,
								]}
							>
								<Text style={styles.linkText}>Ver todos</Text>
							</Pressable>
						)}
					</View>

					{attentionItems.length === 0 ? (
						<View style={styles.okBox}>
							<Icon
								name='shield-check'
								color={colors.status.ok.text}
								size={24}
							/>
							<Text style={styles.okText}>
								Nenhum item vencido ou perto do vencimento.
							</Text>
						</View>
					) : (
						attentionItems
							.slice(0, MAX_ATTENTION_ITEMS)
							.map((item) => (
								<ItemCard key={item.id} item={item} onEdit={onEdit} />
							))
					)}
				</>
			)}
		</ScrollView>
	)
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
	content: {
		padding: spacing.lg,
		paddingBottom: spacing.xl,
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: spacing.lg,
		gap: spacing.md,
	},
	headerIcon: {
		width: 40,
		height: 40,
		borderRadius: radius.full,
	},
	headerTitle: {
		flex: 1,
		fontSize: typography.xl,
		fontWeight: '700',
		color: colors.text.primary,
	},
	card: {
		padding: spacing.lg,
		borderRadius: radius.lg,
		borderWidth: 1,
		borderColor: colors.border.default,
		backgroundColor: colors.bg.surface,
		...shadows.sm,
	},
	cardTitle: {
		fontSize: typography.lg,
		fontWeight: '700',
		color: colors.text.primary,
	},
	ringWrap: {
		alignItems: 'center',
		marginVertical: spacing.lg,
	},
	panelText: {
		fontSize: typography.sm,
		textAlign: 'center',
		color: colors.text.primary,
	},
	pendingText: {
		marginTop: spacing.xs,
		fontSize: typography.sm,
		lineHeight: 20,
		textAlign: 'center',
		color: colors.text.secondary,
	},
	emptyCard: {
		alignItems: 'center',
		paddingVertical: spacing.xxl,
	},
	emptyIcon: {
		width: 80,
		height: 80,
		marginBottom: spacing.lg,
		borderRadius: radius.full,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: colors.brand.subtle,
	},
	emptyTitle: {
		marginBottom: spacing.sm,
		fontSize: typography.lg,
		fontWeight: '700',
		textAlign: 'center',
		color: colors.text.primary,
	},
	emptyText: {
		maxWidth: 300,
		fontSize: typography.sm,
		lineHeight: 22,
		textAlign: 'center',
		color: colors.text.secondary,
	},
	actionButton: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		minHeight: 52,
		marginVertical: spacing.lg,
		paddingHorizontal: spacing.lg,
		gap: spacing.sm,
		borderRadius: radius.md,
		backgroundColor: colors.action.default,
	},
	actionButtonPressed: {
		backgroundColor: colors.action.pressed,
	},
	actionButtonText: {
		fontSize: typography.base,
		fontWeight: '700',
		color: colors.action.onAction,
	},
	statsCard: {
		flexDirection: 'row',
		paddingHorizontal: 0,
		paddingVertical: spacing.md,
	},
	stat: {
		flex: 1,
		alignItems: 'center',
		paddingHorizontal: spacing.xs,
	},
	statDivider: {
		borderLeftWidth: 1,
		borderLeftColor: colors.border.default,
	},
	statLabel: {
		fontSize: typography.sm,
		color: colors.text.secondary,
	},
	statValue: {
		fontSize: typography.xxl,
		fontWeight: '700',
	},
	pressed: {
		opacity: 0.6,
	},
	sectionHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		minHeight: 40,
		marginTop: spacing.lg,
		marginBottom: spacing.sm,
	},
	sectionTitle: {
		flex: 1,
		fontSize: typography.lg,
		fontWeight: '700',
		color: colors.text.primary,
	},
	linkButton: {
		minHeight: 40,
		paddingLeft: spacing.md,
		justifyContent: 'center',
	},
	linkText: {
		fontSize: typography.sm,
		fontWeight: '600',
		color: colors.brand.default,
	},
	okBox: {
		flexDirection: 'row',
		alignItems: 'center',
		padding: spacing.lg,
		gap: spacing.md,
		borderRadius: radius.md,
		borderWidth: 1,
		borderColor: colors.status.ok.border,
		backgroundColor: colors.status.ok.bg,
	},
	okText: {
		flex: 1,
		fontSize: typography.sm,
		fontWeight: '500',
		color: colors.status.ok.text,
	},
})
