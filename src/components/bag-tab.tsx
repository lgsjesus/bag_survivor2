import { useMemo } from 'react'
import {
	FlatList,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from 'react-native'

import { categoryLabels } from '../constants/categories'
import { radius, spacing, ThemeColors, typography } from '../constants/theme'
import { useTheme } from '../hooks/use-theme'
import { ITEM_CATEGORIES, Item, ItemCategory } from '../types/models'
import { needsAttention } from '../utils/item-status'
import { FilterChip } from './filter-chip'
import { Icon } from './icon'
import { ItemCard } from './item-card'
import { SearchInput } from './search-input'

export interface BagFilters {
	name: string
	category: ItemCategory | 'all'
	onlyAttention: boolean
}

export const EMPTY_FILTERS: BagFilters = {
	name: '',
	category: 'all',
	onlyAttention: false,
}

interface BagTabProps {
	items: Item[]
	filters: BagFilters
	onChangeFilters: (filters: BagFilters) => void
	onCreate: () => void
	onEdit: (item: Item) => void
	onDelete: (id: string) => void
}

export function BagTab ({
	items,
	filters,
	onChangeFilters,
	onCreate,
	onEdit,
	onDelete,
}: BagTabProps) {
	const { colors } = useTheme()
	const styles = useMemo(() => createStyles(colors), [colors])

	const filteredItems = useMemo(() => {
		const normalizedName = filters.name.trim().toLowerCase()

		return items.filter((item) => {
			const matchesName = item.name.toLowerCase().includes(normalizedName)
			const matchesCategory =
				filters.category === 'all' || item.category === filters.category

			return (
				matchesName &&
				matchesCategory &&
				(!filters.onlyAttention || needsAttention(item))
			)
		})
	}, [items, filters])

	const isEmpty = items.length === 0

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<Text accessibilityRole='header' style={styles.title}>
					Sua Mochila de Sobrevivência
				</Text>
				<Pressable
					onPress={onCreate}
					accessibilityRole='button'
					accessibilityLabel='Adicionar item'
					style={({ pressed }) => [
						styles.addButton,
						pressed && styles.actionPressed,
					]}
				>
					<Icon name='plus' color={colors.action.onAction} size={26} />
				</Pressable>
			</View>

			<View style={styles.searchWrap}>
				<SearchInput
					value={filters.name}
					onChangeText={(name) => onChangeFilters({ ...filters, name })}
					placeholder='Buscar itens...'
				/>
			</View>

			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				keyboardShouldPersistTaps='handled'
				style={styles.chipsScroll}
				contentContainerStyle={styles.chipsContent}
			>
				<FilterChip
					label='Todos'
					isActive={filters.category === 'all' && !filters.onlyAttention}
					onPress={() =>
						onChangeFilters({ ...EMPTY_FILTERS, name: filters.name })
					}
				/>
				<FilterChip
					label='Atenção'
					isActive={filters.onlyAttention}
					onPress={() =>
						onChangeFilters({
							...filters,
							onlyAttention: !filters.onlyAttention,
						})
					}
				/>
				{ITEM_CATEGORIES.map((category) => {
					const isActive = filters.category === category
					return (
						<FilterChip
							key={category}
							label={categoryLabels[category]}
							isActive={isActive}
							onPress={() =>
								onChangeFilters({
									...filters,
									category: isActive ? 'all' : category,
								})
							}
						/>
					)
				})}
			</ScrollView>

			<FlatList
				data={filteredItems}
				keyExtractor={(item) => item.id}
				renderItem={({ item }) => (
					<ItemCard item={item} onEdit={onEdit} onDelete={onDelete} />
				)}
				keyboardShouldPersistTaps='handled'
				contentContainerStyle={styles.listContent}
				ListHeaderComponent={
					filteredItems.length > 0 ? (
						<Text style={styles.count}>
							{filteredItems.length}{' '}
							{filteredItems.length === 1 ? 'item' : 'itens'}
						</Text>
					) : undefined
				}
				ListEmptyComponent={
					<View style={styles.emptyState}>
						<View style={styles.emptyIcon}>
							<Icon
								name={isEmpty ? 'bag-personal-outline' : 'magnify'}
								color={colors.brand.default}
								size={32}
							/>
						</View>
						<Text style={styles.emptyTitle}>
							{isEmpty ? 'Sua mochila está vazia' : 'Nenhum item encontrado'}
						</Text>
						<Text style={styles.emptyText}>
							{isEmpty
								? 'Cadastre água, alimentos e itens de primeiros socorros para acompanhar as datas de validade.'
								: 'Não encontramos itens com os filtros atuais. Tente buscar outro termo ou limpar os filtros.'}
						</Text>
						<Pressable
							onPress={
								isEmpty ? onCreate : () => onChangeFilters(EMPTY_FILTERS)
							}
							accessibilityRole='button'
							style={({ pressed }) => [
								styles.emptyButton,
								isEmpty && styles.emptyButtonAction,
								pressed && styles.emptyButtonPressed,
							]}
						>
							<Text
								style={[
									styles.emptyButtonText,
									isEmpty && styles.emptyButtonActionText,
								]}
							>
								{isEmpty ? 'Cadastrar Primeiro Item' : 'Limpar Filtros'}
							</Text>
						</Pressable>
					</View>
				}
			/>
		</View>
	)
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
	container: {
		flex: 1,
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingHorizontal: spacing.lg,
		paddingTop: spacing.lg,
		gap: spacing.md,
	},
	title: {
		flex: 1,
		fontSize: typography.xxl,
		fontWeight: '700',
		color: colors.text.primary,
	},
	addButton: {
		width: 48,
		height: 48,
		borderRadius: radius.md,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: colors.action.default,
	},
	actionPressed: {
		backgroundColor: colors.action.pressed,
	},
	searchWrap: {
		paddingHorizontal: spacing.lg,
		paddingTop: spacing.lg,
	},
	chipsScroll: {
		flexGrow: 0,
		flexShrink: 0,
	},
	chipsContent: {
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.md,
		gap: spacing.sm,
	},
	listContent: {
		flexGrow: 1,
		paddingHorizontal: spacing.lg,
		paddingBottom: spacing.xl,
	},
	count: {
		marginBottom: spacing.sm,
		fontSize: typography.sm,
		color: colors.text.secondary,
	},
	emptyState: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		padding: spacing.xl,
	},
	emptyIcon: {
		width: 64,
		height: 64,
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
		marginBottom: spacing.xl,
		fontSize: typography.sm,
		lineHeight: 22,
		textAlign: 'center',
		color: colors.text.secondary,
	},
	emptyButton: {
		minHeight: 48,
		paddingHorizontal: spacing.xl,
		borderRadius: radius.md,
		borderWidth: 1,
		borderColor: colors.border.default,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: colors.bg.surface,
	},
	emptyButtonAction: {
		borderColor: colors.action.default,
		backgroundColor: colors.action.default,
	},
	emptyButtonPressed: {
		opacity: 0.8,
	},
	emptyButtonText: {
		fontSize: typography.base,
		fontWeight: '600',
		color: colors.text.primary,
	},
	emptyButtonActionText: {
		color: colors.action.onAction,
	},
})
