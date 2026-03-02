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

import { listSuggestedItems } from '../services/items-service'
import { ITEM_CATEGORIES, ItemCategory, SuggestedItem } from '../types/models'
import { categoryLabels } from '../constants/categories'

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
			.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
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
					{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12 },
				]}
			>
			<View
				style={[
					styles.container,
					{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12 },
				]}
			>
				<Text style={styles.title}>Sugerir Itens</Text>
				<TextInput
					value={search}
					onChangeText={setSearch}
					placeholder='Buscar sugestão'
					style={styles.input}
					placeholderTextColor='#cbd5e1'
				/>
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
						<Text numberOfLines={1} style={styles.categoryFilterText}>Todas</Text>
					</Pressable>
					{ITEM_CATEGORIES.map((category) => (
						<Pressable
							key={category}
							onPress={() => setCategoryFilter(category)}
							style={[
								styles.categoryFilterButton,
								categoryFilter === category && styles.categoryFilterButtonActive,
							]}
						>
							<Text numberOfLines={1} style={styles.categoryFilterText}>{categoryLabels[category]}</Text>
						</Pressable>
					))}
				</ScrollView>
				<FlatList
					data={filteredItems}
					keyExtractor={(item) => item.id}
					renderItem={({ item }) => (
						<Pressable
							onPress={() => {
								onSelect(item)
								onClose()
							}}
							style={styles.itemButton}
						>
							<Text style={styles.itemTitle}>{item.name}</Text>
						</Pressable>
					)}
				/>
				<Pressable onPress={onClose} style={styles.secondaryButton}>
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
		backgroundColor: '#111827',
		paddingHorizontal: 16,
	},
	title: {
		fontSize: 20,
		fontWeight: '800',
		color: '#f8fafc',
		marginBottom: 12,
	},
	input: {
		borderWidth: 1,
		borderRadius: 12,
		paddingHorizontal: 12,
		paddingVertical: 10,
		marginBottom: 10,
		borderColor: '#374151',
		backgroundColor: '#1f2937',
		color: '#f9fafb',
	},
	categoryFilterWrap: {
		paddingRight: 12,
		marginTop: 5,
		height: 25,
		gap: 8,
		alignItems: 'center',
	},
	categoryFilterScroll: {
		marginTop:8,
		marginBottom: 15,
		minHeight: 40,
		maxHeight: 45,
	},
	categoryFilterButton: {
		height: 36,
		marginTop:10,
		marginBottom: 8,
		paddingHorizontal: 14,
		borderRadius: 999,
		justifyContent: 'center',
		alignItems: 'center',
		alignSelf: 'center',
		flexShrink: 0,
		backgroundColor: '#1f2937',
		borderWidth: 1,
		borderColor: '#374151',
	},
	categoryFilterButtonActive: {
		backgroundColor: '#84cc16',
		borderColor: '#84cc16',
	},
	categoryFilterText: {
		fontSize: 12,
		lineHeight: 16,
		fontWeight: '600',
		color: '#f9fafb',
		includeFontPadding: false,
	},
	itemButton: {
		paddingVertical: 12,
		paddingHorizontal: 10,
		backgroundColor: '#1f2937',
		borderRadius: 10,
		marginBottom: 8,
		borderBottomWidth: 1,
		borderBottomColor: '#374151',
	},
	itemTitle: {
		fontSize: 16,
		fontWeight: '700',
		color: '#f8fafc',
	},
	itemCategory: {
		fontSize: 13,
		color: '#9ca3af',
		marginTop: 2,
	},
	secondaryButton: {
		marginTop: 16,
		alignSelf: 'center',
		paddingVertical: 10,
		paddingHorizontal: 16,
		borderRadius: 999,
		backgroundColor: '#1f2937',
		borderWidth: 1,
		borderColor: '#374151',
	},
	secondaryButtonText: {
		fontWeight: '700',
		color: '#e5e7eb',
	},
})
