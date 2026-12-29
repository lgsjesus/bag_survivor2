import { useEffect, useMemo, useState } from 'react'
import {
	FlatList,
	Modal,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { categoryIcons, categoryLabels } from '../constants/categories'
import { radius, spacing, ThemeColors, typography } from '../constants/theme'
import { useTheme } from '../hooks/use-theme'
import { listSuggestedItems } from '../services/items-service'
import { ITEM_CATEGORIES, ItemCategory, SuggestedItem } from '../types/models'
import { FilterChip } from './filter-chip'
import { Icon } from './icon'
import { SearchInput } from './search-input'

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
	const { colors } = useTheme()
	const styles = useMemo(() => createStyles(colors), [colors])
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
						<Text accessibilityRole='header' style={styles.title}>Sugerir Itens</Text>
						<Text style={styles.subtitle}>
							Toque em uma sugestão para preencher o cadastro
						</Text>
					</View>
					<Pressable
						onPress={onClose}
						accessibilityRole='button'
						accessibilityLabel='Fechar'
						style={({ pressed }) => [
							styles.closeIconButton,
							pressed && { opacity: 0.75 },
						]}
					>
						<Icon name='close' color={colors.text.primary} />
					</Pressable>
				</View>

				<View style={styles.controlsSection}>
					<View style={styles.searchWrap}>
						<SearchInput
							value={search}
							onChangeText={setSearch}
							placeholder='Buscar sugestão por nome...'
						/>
					</View>

					<ScrollView
						horizontal
						keyboardShouldPersistTaps='handled'
						showsHorizontalScrollIndicator={false}
						style={styles.categoryFilterScroll}
						contentContainerStyle={styles.categoryFilterWrap}
					>
						<FilterChip
							label='Todas'
							isActive={categoryFilter === 'all'}
							onPress={() => setCategoryFilter('all')}
						/>
						{ITEM_CATEGORIES.map((category) => (
							<FilterChip
								key={category}
								label={categoryLabels[category]}
								isActive={categoryFilter === category}
								onPress={() => setCategoryFilter(category)}
							/>
						))}
					</ScrollView>
				</View>

				<FlatList
					data={filteredItems}
					keyExtractor={(item) => item.id}
					contentContainerStyle={styles.listContent}
					keyboardShouldPersistTaps='handled'
					renderItem={({ item }) => (
						<Pressable
							onPress={() => {
								onSelect(item)
								onClose()
							}}
							accessibilityRole='button'
							accessibilityLabel={`Usar ${item.name}, ${categoryLabels[item.category]}`}
							style={({ pressed }) => [
								styles.itemButton,
								pressed && styles.itemButtonPressed,
							]}
						>
							<View
								style={[
									styles.itemIcon,
									{ backgroundColor: colors.category[item.category].bg },
								]}
							>
								<Icon
									name={categoryIcons[item.category]}
									color={colors.category[item.category].icon}
									size={24}
								/>
							</View>
							<View style={styles.itemInfo}>
								<Text style={styles.itemTitle}>{item.name}</Text>
								<Text style={styles.itemCategory}>
									{categoryLabels[item.category]}
								</Text>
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
						accessibilityRole='button'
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

const createStyles = (colors: ThemeColors) => StyleSheet.create({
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
		width: 40,
		height: 40,
		borderRadius: radius.full,
		backgroundColor: colors.bg.elevated,
		alignItems: 'center',
		justifyContent: 'center',
	},
	controlsSection: {
		paddingTop: spacing.lg,
		paddingBottom: spacing.sm,
		borderBottomWidth: 1,
		borderBottomColor: colors.border.default,
	},
	searchWrap: {
		marginHorizontal: spacing.lg,
		marginBottom: spacing.md,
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
		paddingHorizontal: spacing.md,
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
	itemIcon: {
		width: 44,
		height: 44,
		borderRadius: radius.sm,
		alignItems: 'center',
		justifyContent: 'center',
	},
	itemCategory: {
		marginTop: 2,
		fontSize: typography.xs,
		color: colors.text.secondary,
	},
	itemTitle: {
		fontSize: typography.base,
		fontWeight: '700',
		color: colors.text.primary,
	},
	selectPill: {
		backgroundColor: colors.brand.subtle,
		borderWidth: 1,
		borderColor: colors.border.brand,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.xs + 2,
		borderRadius: radius.full,
	},
	selectPillText: {
		fontSize: typography.xs,
		fontWeight: '700',
		color: colors.brand.default,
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
		borderRadius: radius.md,
		backgroundColor: colors.bg.surface,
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
