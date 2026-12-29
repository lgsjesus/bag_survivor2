import { useEffect, useMemo, useState } from 'react'
import {
	FlatList,
	Modal,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { categoryLabels } from '../constants/categories'
import { colors, radius, spacing, typography } from '../constants/theme'
import { listSuggestedItems } from '../services/items-service'
import { ITEM_CATEGORIES, ItemCategory, SuggestedItem } from '../types/models'

interface SuggestionModalProps {
	visible: boolean
	onClose: () => void
	onSelect: (item: SuggestedItem) => void
}

export function SuggestionModal ({
	visible,
	onClose,
	onSelect,
}: SuggestionModalProps) {
	const insets = useSafeAreaInsets()
	const [search, setSearch] = useState('')
	const [items, setItems] = useState<SuggestedItem[]>([])
	const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>('all')

	useEffect(() => {
		if (!visible) {
			return
		}

		let isActive = true
		listSuggestedItems(search).then((result) => {
			if (isActive) {
				setItems(result)
			}
		})

		return () => {
			isActive = false
		}
	}, [visible, search])

	const filteredItems = useMemo(() => {
		return items
			.filter((item) => {
				if (categoryFilter === 'all') {
					return true
				}

				return item.category === categoryFilter
			})
			.sort((a, b) =>
				a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }),
			)
	}, [items, categoryFilter])

	return (
		<Modal
			visible={visible}
			animationType='slide'
			onRequestClose={onClose}
			statusBarTranslucent
		>
			<SafeAreaView
				style={[
					styles.container,
					{
						paddingTop: insets.top + spacing.sm,
						paddingBottom: Math.max(insets.bottom, spacing.md),
					},
				]}
				edges={['left', 'right']}
			>
				<View style={styles.modalHeader}>
					<View style={styles.headerTextWrap}>
						<Text style={styles.title}>Sugerir Itens</Text>
						<Text style={styles.subtitle}>
							Toque em uma sugestão para preencher o cadastro
						</Text>
					</View>
					<Pressable
						onPress={onClose}
						hitSlop={8}
						style={({ pressed }) => [
							styles.closeIconButton,
							pressed && { opacity: 0.75 },
						]}
					>
						<Text style={styles.closeIconText}>✕</Text>
					</Pressable>
				</View>

				<View style={styles.controlsSection}>
					<View style={styles.searchWrap}>
						<TextInput
							value={search}
							onChangeText={setSearch}
							placeholder='Buscar sugestão por nome...'
							style={styles.input}
							placeholderTextColor={colors.text.muted}
						/>
						{search.length > 0 && (
							<Pressable
								onPress={() => setSearch('')}
								hitSlop={8}
								style={styles.clearButton}
							>
								<Text style={styles.clearButtonText}>✕</Text>
							</Pressable>
						)}
					</View>

					<ScrollView
						horizontal
						showsHorizontalScrollIndicator={false}
						style={styles.categoryFilterScroll}
						contentContainerStyle={styles.categoryFilterWrap}
					>
						<Pressable
							onPress={() => setCategoryFilter('all')}
							style={[
								styles.categoryFilterButton,
								categoryFilter === 'all' && styles.categoryFilterButtonActive,
							]}
						>
							<Text
								numberOfLines={1}
								style={[
									styles.categoryFilterText,
									categoryFilter === 'all' && styles.categoryFilterTextActive,
								]}
							>
								Todas
							</Text>
						</Pressable>
						{ITEM_CATEGORIES.map((category) => {
							const isActive = categoryFilter === category
							return (
								<Pressable
									key={category}
									onPress={() => setCategoryFilter(category)}
									style={[
										styles.categoryFilterButton,
										isActive && styles.categoryFilterButtonActive,
									]}
								>
									<Text
										numberOfLines={1}
										style={[
											styles.categoryFilterText,
											isActive && styles.categoryFilterTextActive,
										]}
									>
										{categoryLabels[category]}
									</Text>
								</Pressable>
							)
						})}
					</ScrollView>
				</View>

				<FlatList
					data={filteredItems}
					keyExtractor={(item) => item.id}
					contentContainerStyle={styles.listContent}
					renderItem={({ item }) => (
						<Pressable
							onPress={() => {
								onSelect(item)
								onClose()
							}}
							style={({ pressed }) => [
								styles.itemButton,
								pressed && styles.itemButtonPressed,
							]}
						>
							<View style={styles.itemInfo}>
								<Text style={styles.itemCategory}>
									{categoryLabels[item.category]}
								</Text>
								<Text style={styles.itemTitle}>{item.name}</Text>
							</View>
							<View style={styles.selectPill}>
								<Text style={styles.selectPillText}>Usar</Text>
							</View>
						</Pressable>
					)}
					ListEmptyComponent={
						<View style={styles.emptyState}>
							<Text style={styles.emptyTitle}>Nenhuma sugestão encontrada</Text>
							<Text style={styles.emptyText}>
								Tente buscar outro termo ou selecione outra categoria acima.
							</Text>
						</View>
					}
				/>

				<View style={styles.footer}>
					<Pressable
						onPress={onClose}
						style={({ pressed }) => [
							styles.secondaryButton,
							pressed && { opacity: 0.8 },
						]}
					>
						<Text style={styles.secondaryButtonText}>Fechar</Text>
					</Pressable>
				</View>
			</SafeAreaView>
		</Modal>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.bg.base,
	},
	modalHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.md,
		backgroundColor: colors.bg.surface,
		borderBottomWidth: 1,
		borderBottomColor: colors.border.default,
		gap: spacing.md,
	},
	headerTextWrap: {
		flex: 1,
	},
	title: {
		fontSize: typography.xl,
		fontWeight: '700',
		color: colors.text.primary,
	},
	subtitle: {
		fontSize: typography.xs,
		color: colors.text.secondary,
		marginTop: 2,
	},
	closeIconButton: {
		width: 36,
		height: 36,
		borderRadius: radius.full,
		backgroundColor: colors.bg.elevated,
		alignItems: 'center',
		justifyContent: 'center',
	},
	closeIconText: {
		fontSize: typography.sm,
		fontWeight: '700',
		color: colors.text.primary,
	},
	controlsSection: {
		paddingTop: spacing.lg,
		paddingBottom: spacing.sm,
		borderBottomWidth: 1,
		borderBottomColor: colors.border.subtle,
	},
	searchWrap: {
		position: 'relative',
		justifyContent: 'center',
		marginHorizontal: spacing.lg,
		marginBottom: spacing.md,
	},
	input: {
		borderWidth: 1,
		borderRadius: radius.md,
		paddingLeft: spacing.lg,
		paddingRight: spacing.xxxl,
		paddingVertical: spacing.md,
		minHeight: 48,
		borderColor: colors.border.default,
		backgroundColor: colors.bg.surface,
		color: colors.text.primary,
		fontSize: typography.base,
	},
	clearButton: {
		position: 'absolute',
		right: spacing.md,
		width: 28,
		height: 28,
		borderRadius: radius.full,
		backgroundColor: colors.bg.elevated,
		alignItems: 'center',
		justifyContent: 'center',
	},
	clearButtonText: {
		color: colors.text.primary,
		fontSize: typography.xs,
		fontWeight: '700',
	},
	categoryFilterScroll: {
		flexGrow: 0,
	},
	categoryFilterWrap: {
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.xs,
		gap: spacing.sm,
		alignItems: 'center',
	},
	categoryFilterButton: {
		minHeight: 36,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.sm,
		borderRadius: radius.full,
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: colors.bg.surface,
		borderWidth: 1,
		borderColor: colors.border.default,
	},
	categoryFilterButtonActive: {
		backgroundColor: colors.primary.default,
		borderColor: colors.primary.default,
	},
	categoryFilterText: {
		fontSize: typography.xs,
		fontWeight: '600',
		color: colors.text.primary,
		includeFontPadding: false,
	},
	categoryFilterTextActive: {
		color: colors.text.inverse,
		fontWeight: '700',
	},
	listContent: {
		paddingHorizontal: spacing.lg,
		paddingTop: spacing.md,
		paddingBottom: spacing.xl,
		flexGrow: 1,
	},
	itemButton: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingVertical: spacing.md,
		paddingHorizontal: spacing.lg,
		backgroundColor: colors.bg.surface,
		borderRadius: radius.md,
		marginBottom: spacing.sm,
		borderWidth: 1,
		borderColor: colors.border.default,
		gap: spacing.md,
	},
	itemButtonPressed: {
		backgroundColor: colors.bg.elevated,
	},
	itemInfo: {
		flex: 1,
	},
	itemCategory: {
		fontSize: typography.xs,
		fontWeight: '600',
		color: colors.text.secondary,
		textTransform: 'uppercase',
		letterSpacing: 0.5,
		marginBottom: 2,
	},
	itemTitle: {
		fontSize: typography.base,
		fontWeight: '700',
		color: colors.text.primary,
	},
	selectPill: {
		backgroundColor: colors.primary.subtle,
		borderWidth: 1,
		borderColor: colors.border.accent,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.xs + 2,
		borderRadius: radius.full,
	},
	selectPillText: {
		fontSize: typography.xs,
		fontWeight: '700',
		color: colors.primary.text,
	},
	emptyState: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		paddingVertical: spacing.xxxl,
		paddingHorizontal: spacing.xl,
	},
	emptyTitle: {
		fontSize: typography.base,
		fontWeight: '700',
		color: colors.text.primary,
		marginBottom: spacing.xs,
		textAlign: 'center',
	},
	emptyText: {
		fontSize: typography.sm,
		color: colors.text.secondary,
		textAlign: 'center',
		lineHeight: 20,
	},
	footer: {
		paddingHorizontal: spacing.lg,
		paddingTop: spacing.md,
		borderTopWidth: 1,
		borderTopColor: colors.border.default,
		backgroundColor: colors.bg.surface,
	},
	secondaryButton: {
		minHeight: 48,
		borderRadius: radius.full,
		backgroundColor: colors.bg.elevated,
		borderWidth: 1,
		borderColor: colors.border.default,
		alignItems: 'center',
		justifyContent: 'center',
	},
	secondaryButtonText: {
		fontSize: typography.base,
		fontWeight: '600',
		color: colors.text.primary,
	},
})
