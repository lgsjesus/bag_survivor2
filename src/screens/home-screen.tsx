import { useCallback, useEffect, useMemo, useState } from 'react'
import {
	Alert,
	FlatList,
	Image,
	Pressable,
	StatusBar,
	StyleSheet,
	Switch,
	Text,
	TextInput,
	View,
} from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { ItemCard } from '../components/item-card'
import { ItemFormModal } from '../components/item-form-modal'
import { SuggestionModal } from '../components/suggestion-modal'
import { colors, radius, shadows, spacing, typography } from '../constants/theme'
import {
	buildSummary,
	createOrUpdateItem,
	deleteItemById,
	listItems,
	updateItemById,
} from '../services/items-service'
import {
	checkAndNotifyAtOpen,
	isNotificationRuntimeSupported,
	shouldShowNotificationPermissionGuidance,
} from '../services/notification-service'
import { Item, ItemInput, SuggestedItem } from '../types/models'
import { isExpired, isExpiringSoon } from '../utils/item-status'

export function HomeScreen () {
	const insets = useSafeAreaInsets()
	const [items, setItems] = useState<Item[]>([])
	const [isFormVisible, setIsFormVisible] = useState(false)
	const [isSuggestionVisible, setIsSuggestionVisible] = useState(false)
	const [editingItem, setEditingItem] = useState<Item | null>(null)
	const [selectedSuggestion, setSelectedSuggestion] = useState<SuggestedItem | null>(
		null,
	)
	const [showOnlyAttentionItems, setShowOnlyAttentionItems] = useState(false)
	const [nameFilter, setNameFilter] = useState('')

	const loadItems = useCallback(async (options?: { notifyOnOpen?: boolean }) => {
		const nextItems = await listItems()
		setItems(nextItems)

		if (options?.notifyOnOpen) {
			await checkAndNotifyAtOpen(nextItems)
		}
	}, [])

	useEffect(() => {
		loadItems({ notifyOnOpen: true }).catch((err) => {
			Alert.alert('Erro', (err as Error).message)
		})

		if (!isNotificationRuntimeSupported()) {
			shouldShowNotificationPermissionGuidance()
				.then((shouldShow) => {
					if (!shouldShow) {
						return
					}

					Alert.alert(
						'Notificações no Expo Go',
						'Use um development build para testar notificações locais sem limitações do Expo Go.',
					)
				})
				.catch(() => {
					// fluxo não bloqueante
				})
		}
	}, [loadItems])

	const summary = useMemo(() => buildSummary(items), [items])

	const filteredItems = useMemo(() => {
		const normalizedFilter = nameFilter.trim().toLowerCase()

		return items.filter((item) => {
			const matchesName =
				normalizedFilter.length === 0 ||
				item.name.toLowerCase().includes(normalizedFilter)

			if (!matchesName) {
				return false
			}

			if (!showOnlyAttentionItems) {
				return true
			}

			return isExpired(item) || isExpiringSoon(item)
		})
	}, [items, nameFilter, showOnlyAttentionItems])

	const handleOpenCreate = () => {
		setEditingItem(null)
		setSelectedSuggestion(null)
		setIsFormVisible(true)
	}

	const handleSave = async (input: ItemInput) => {
		if (editingItem) {
			await updateItemById(editingItem.id, input)
		} else {
			await createOrUpdateItem(input)
		}

		await loadItems()
	}

	const handleEdit = (item: Item) => {
		setEditingItem(item)
		setSelectedSuggestion(null)
		setIsFormVisible(true)
	}

	const handleDelete = async (id: string) => {
		await deleteItemById(id)
		await loadItems()
	}

	const handleClearFilters = () => {
		setNameFilter('')
		setShowOnlyAttentionItems(false)
	}

	const hasActiveFilters = nameFilter.trim().length > 0 || showOnlyAttentionItems

	return (
		<SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
			<StatusBar barStyle='light-content' />

			<View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
				<View style={styles.headerTopRow}>
					<View style={styles.titleRow}>
						<Image
							source={require('../../assets/icon.png')}
							style={styles.titleIcon}
						/>
						<View style={styles.titleTextWrap}>
							<Text style={styles.title}>Mochila de Emergência</Text>
							<Text style={styles.subtitle}>
								Gestão de suprimentos e validades
							</Text>
						</View>
					</View>

					<Pressable
						onPress={handleOpenCreate}
						style={({ pressed }) => [
							styles.primaryButton,
							pressed && styles.primaryButtonPressed,
						]}
					>
						<Text style={styles.primaryButtonText}>+ Novo Item</Text>
					</Pressable>
				</View>

				<View style={styles.statsGrid}>
					<View style={styles.statCard}>
						<Text style={styles.statValue}>{summary.total}</Text>
						<Text style={styles.statLabel}>TOTAL</Text>
					</View>

					<Pressable
						onPress={() => setShowOnlyAttentionItems((prev) => !prev)}
						style={[
							styles.statCard,
							summary.expiringSoon > 0 && styles.statCardWarning,
						]}
					>
						<Text
							style={[
								styles.statValue,
								summary.expiringSoon > 0 && { color: colors.status.soon.text },
							]}
						>
							{summary.expiringSoon}
						</Text>
						<Text style={styles.statLabel}>VENCENDO (7D)</Text>
					</Pressable>

					<Pressable
						onPress={() => setShowOnlyAttentionItems((prev) => !prev)}
						style={[
							styles.statCard,
							summary.expired > 0 && styles.statCardDanger,
						]}
					>
						<Text
							style={[
								styles.statValue,
								summary.expired > 0 && { color: colors.status.expired.text },
							]}
						>
							{summary.expired}
						</Text>
						<Text style={styles.statLabel}>VENCIDOS</Text>
					</Pressable>
				</View>
			</View>

			<View style={styles.controlsSection}>
				<View style={styles.searchInputWrap}>
					<TextInput
						value={nameFilter}
						onChangeText={setNameFilter}
						placeholder='Buscar item pelo nome...'
						placeholderTextColor={colors.text.muted}
						style={styles.filterInput}
					/>
					{nameFilter.length > 0 && (
						<Pressable
							onPress={() => setNameFilter('')}
							hitSlop={8}
							style={styles.clearSearchButton}
						>
							<Text style={styles.clearSearchText}>✕</Text>
						</Pressable>
					)}
				</View>

				<Pressable
					onPress={() => setShowOnlyAttentionItems((prev) => !prev)}
					style={[
						styles.switchCard,
						showOnlyAttentionItems && styles.switchCardActive,
					]}
				>
					<View style={styles.switchTextGroup}>
						<Text style={styles.switchTitle}>Atenção imediata</Text>
						<Text style={styles.switchSubtitle}>
							Mostrar apenas vencidos ou vencendo em 7 dias
						</Text>
					</View>
					<Switch
						value={showOnlyAttentionItems}
						onValueChange={setShowOnlyAttentionItems}
						trackColor={{
							false: colors.bg.elevated,
							true: colors.primary.default,
						}}
						thumbColor={
							showOnlyAttentionItems ? colors.text.inverse : colors.text.primary
						}
					/>
				</Pressable>

				<View style={styles.sectionHeaderRow}>
					<Text style={styles.sectionTitle}>Itens da Mochila</Text>
					<View style={styles.countBadge}>
						<Text style={styles.countBadgeText}>
							{filteredItems.length}{' '}
							{filteredItems.length === 1 ? 'item' : 'itens'}
						</Text>
					</View>
				</View>
			</View>

			<FlatList
				data={filteredItems}
				keyExtractor={(item) => item.id}
				renderItem={({ item }) => (
					<ItemCard
						item={item}
						onEdit={handleEdit}
						onDelete={(id) => {
							handleDelete(id).catch((err) => {
								Alert.alert('Erro', (err as Error).message)
							})
						}}
					/>
				)}
				contentContainerStyle={styles.listContent}
				ListEmptyComponent={
					<View style={styles.emptyState}>
						<View style={styles.emptyBadge}>
							<Text style={styles.emptyBadgeIcon}>
								{items.length === 0 ? '🎒' : '🔍'}
							</Text>
						</View>
						<Text style={styles.emptyTitle}>
							{items.length === 0
								? 'Sua mochila está vazia'
								: 'Nenhum item encontrado'}
						</Text>
						<Text style={styles.emptyText}>
							{items.length === 0
								? 'Cadastre água, alimentos e itens de primeiros socorros para acompanhar as datas de validade.'
								: 'Não encontramos itens com os filtros atuais. Tente buscar outro termo ou limpar os filtros.'}
						</Text>
						{items.length === 0 ? (
							<Pressable
								onPress={handleOpenCreate}
								style={({ pressed }) => [
									styles.emptyCtaButton,
									pressed && styles.primaryButtonPressed,
								]}
							>
								<Text style={styles.primaryButtonText}>
									+ Cadastrar Primeiro Item
								</Text>
							</Pressable>
						) : hasActiveFilters ? (
							<Pressable
								onPress={handleClearFilters}
								style={({ pressed }) => [
									styles.emptySecondaryButton,
									pressed && { opacity: 0.8 },
								]}
							>
								<Text style={styles.emptySecondaryButtonText}>
									Limpar Filtros
								</Text>
							</Pressable>
						) : null}
					</View>
				}
			/>

			<ItemFormModal
				visible={isFormVisible}
				editingItem={editingItem}
				onClose={() => setIsFormVisible(false)}
				onOpenSuggestions={() => setIsSuggestionVisible(true)}
				onSave={handleSave}
				selectedSuggestion={selectedSuggestion}
			/>

			<SuggestionModal
				visible={isSuggestionVisible}
				onClose={() => setIsSuggestionVisible(false)}
				onSelect={(item) => setSelectedSuggestion(item)}
			/>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.bg.base,
	},
	header: {
		paddingHorizontal: spacing.lg,
		paddingBottom: spacing.lg,
		backgroundColor: colors.bg.surface,
		borderBottomWidth: 1,
		borderBottomColor: colors.border.default,
		...shadows.sm,
	},
	headerTopRow: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: spacing.md,
	},
	titleRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: spacing.md,
		flex: 1,
	},
	titleIcon: {
		width: 40,
		height: 40,
		borderRadius: radius.md,
		borderWidth: 1,
		borderColor: colors.border.default,
	},
	titleTextWrap: {
		flex: 1,
	},
	title: {
		fontSize: typography.lg,
		fontWeight: '700',
		color: colors.text.primary,
		lineHeight: 22,
	},
	subtitle: {
		fontSize: typography.xs,
		color: colors.text.secondary,
		marginTop: 2,
	},
	primaryButton: {
		backgroundColor: colors.primary.default,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.sm + 2,
		minHeight: 40,
		borderRadius: radius.full,
		alignItems: 'center',
		justifyContent: 'center',
		...shadows.sm,
	},
	primaryButtonPressed: {
		backgroundColor: colors.primary.pressed,
	},
	primaryButtonText: {
		color: colors.text.inverse,
		fontSize: typography.sm,
		fontWeight: '700',
	},
	statsGrid: {
		flexDirection: 'row',
		gap: spacing.sm,
		marginTop: spacing.lg,
	},
	statCard: {
		flex: 1,
		backgroundColor: colors.bg.base,
		borderRadius: radius.md,
		paddingVertical: spacing.sm + 2,
		paddingHorizontal: spacing.md,
		borderWidth: 1,
		borderColor: colors.border.default,
		alignItems: 'flex-start',
	},
	statCardWarning: {
		borderColor: colors.status.soon.border,
		backgroundColor: colors.status.soon.bg,
	},
	statCardDanger: {
		borderColor: colors.status.expired.border,
		backgroundColor: colors.status.expired.bg,
	},
	statValue: {
		fontSize: typography.xxl,
		fontWeight: '700',
		color: colors.text.primary,
		lineHeight: 28,
	},
	statLabel: {
		fontSize: typography.xs,
		fontWeight: '600',
		color: colors.text.secondary,
		letterSpacing: 0.4,
		marginTop: 2,
	},
	controlsSection: {
		paddingHorizontal: spacing.lg,
		paddingTop: spacing.lg,
		paddingBottom: spacing.sm,
	},
	searchInputWrap: {
		position: 'relative',
		justifyContent: 'center',
		marginBottom: spacing.sm,
	},
	filterInput: {
		borderWidth: 1,
		borderColor: colors.border.default,
		backgroundColor: colors.bg.surface,
		color: colors.text.primary,
		fontSize: typography.base,
		paddingLeft: spacing.lg,
		paddingRight: spacing.xxxl,
		paddingVertical: spacing.md,
		minHeight: 48,
		borderRadius: radius.md,
	},
	clearSearchButton: {
		position: 'absolute',
		right: spacing.md,
		width: 28,
		height: 28,
		borderRadius: radius.full,
		backgroundColor: colors.bg.elevated,
		alignItems: 'center',
		justifyContent: 'center',
	},
	clearSearchText: {
		color: colors.text.primary,
		fontSize: typography.xs,
		fontWeight: '700',
	},
	switchCard: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		backgroundColor: colors.bg.surface,
		borderWidth: 1,
		borderColor: colors.border.default,
		borderRadius: radius.md,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.sm + 2,
		marginBottom: spacing.lg,
		gap: spacing.md,
	},
	switchCardActive: {
		borderColor: colors.border.accent,
		backgroundColor: colors.primary.subtle,
	},
	switchTextGroup: {
		flex: 1,
	},
	switchTitle: {
		color: colors.text.primary,
		fontWeight: '600',
		fontSize: typography.sm,
	},
	switchSubtitle: {
		color: colors.text.secondary,
		fontSize: typography.xs,
		marginTop: 2,
	},
	sectionHeaderRow: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginBottom: spacing.xs,
	},
	sectionTitle: {
		fontSize: typography.lg,
		fontWeight: '700',
		color: colors.text.primary,
	},
	countBadge: {
		backgroundColor: colors.bg.surface,
		borderWidth: 1,
		borderColor: colors.border.default,
		paddingHorizontal: spacing.sm + 2,
		paddingVertical: spacing.xs,
		borderRadius: radius.full,
	},
	countBadgeText: {
		fontSize: typography.xs,
		fontWeight: '600',
		color: colors.text.secondary,
	},
	listContent: {
		paddingHorizontal: spacing.lg,
		paddingBottom: spacing.xxl,
		paddingTop: spacing.xs,
		flexGrow: 1,
	},
	emptyState: {
		flex: 1,
		paddingHorizontal: spacing.xl,
		paddingVertical: spacing.xxxl,
		alignItems: 'center',
		justifyContent: 'center',
	},
	emptyBadge: {
		width: 64,
		height: 64,
		borderRadius: radius.full,
		backgroundColor: colors.bg.surface,
		borderWidth: 1,
		borderColor: colors.border.default,
		alignItems: 'center',
		justifyContent: 'center',
		marginBottom: spacing.lg,
	},
	emptyBadgeIcon: {
		fontSize: typography.xxl,
	},
	emptyTitle: {
		fontSize: typography.lg,
		fontWeight: '700',
		color: colors.text.primary,
		textAlign: 'center',
		marginBottom: spacing.sm,
	},
	emptyText: {
		fontSize: typography.sm,
		lineHeight: 22,
		color: colors.text.secondary,
		textAlign: 'center',
		maxWidth: 300,
		marginBottom: spacing.xl,
	},
	emptyCtaButton: {
		backgroundColor: colors.primary.default,
		paddingHorizontal: spacing.xl,
		paddingVertical: spacing.md,
		borderRadius: radius.full,
		...shadows.sm,
	},
	emptySecondaryButton: {
		backgroundColor: colors.bg.surface,
		borderWidth: 1,
		borderColor: colors.border.default,
		paddingHorizontal: spacing.xl,
		paddingVertical: spacing.md,
		borderRadius: radius.full,
	},
	emptySecondaryButtonText: {
		color: colors.text.primary,
		fontSize: typography.sm,
		fontWeight: '600',
	},
})
