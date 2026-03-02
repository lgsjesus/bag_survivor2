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

			return isExpired(item) || isExpiringSoon(item, 7)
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

	return (
		<SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
			<StatusBar barStyle='light-content' backgroundColor='#111827' />
			<View style={[styles.header, { paddingTop: insets.top + 8 }]}>
				<View style={styles.titleRow}>
					<Image source={require('../../assets/icon.png')} style={styles.titleIcon} />
					<Text style={styles.title}>Mochila de Emergência</Text>
				</View>
				<Pressable onPress={handleOpenCreate} style={styles.primaryButton}>
					<Text style={styles.primaryButtonText}>Cadastrar Item</Text>
				</Pressable>
			</View>

			<View style={styles.listHeader}>
				<Text style={styles.sectionTitle}>Itens da Mochila</Text>
				<TextInput
					value={nameFilter}
					onChangeText={setNameFilter}
					placeholder='Filtrar por nome'
					placeholderTextColor='#94a3b8'
					style={styles.filterInput}
				/>
				<View style={styles.switchRow}>
					<Text style={styles.switchLabel}>
						Mostrar só vencendo (7 dias) ou vencidos
					</Text>
					<Switch
						value={showOnlyAttentionItems}
						onValueChange={setShowOnlyAttentionItems}
						trackColor={{ false: '#374151', true: '#84cc16' }}
						thumbColor={showOnlyAttentionItems ? '#111827' : '#f9fafb'}
					/>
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
				ListFooterComponent={
					items.length > 0 ? (
						<View style={styles.statsRow}>
							<Text style={styles.statsText}>Total: {summary.total}</Text>
							<Text style={styles.statsText}>
								Vencendo (7 dias): {summary.expiringSoon}
							</Text>
							<Text style={styles.statsText}>Vencidos: {summary.expired}</Text>
						</View>
					) : null
				}
				ListEmptyComponent={
					<View style={styles.emptyState}>
						<Text style={styles.emptyText}>
							{items.length === 0
								? 'Você ainda não cadastrou itens. Cadastre agora para montar sua mochila.'
								: 'Nenhum item encontrado com esse filtro.'}
						</Text>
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
		backgroundColor: '#0f172a',
	},
	header: {
		paddingHorizontal: 16,
		paddingBottom: 14,
		backgroundColor: '#111827',
		borderBottomWidth: 1,
		borderBottomColor: '#1f2937',
	},
	titleRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
	},
	titleIcon: {
		width: 34,
		height: 34,
		borderRadius: 8,
	},
	title: {
		fontSize: 21,
		fontWeight: '800',
		color: '#f8fafc',
	},
	primaryButton: {
		backgroundColor: '#84cc16',
		marginTop: 10,
		alignSelf: 'flex-start',
		paddingHorizontal: 14,
		paddingVertical: 10,
		borderRadius: 999,
	},
	primaryButtonText: {
		color: '#111827',
		fontWeight: '700',
	},
	listHeader: {
		paddingHorizontal: 16,
		marginTop: 14,
		marginBottom: 8,
	},
	sectionTitle: {
		fontSize: 18,
		fontWeight: '800',
		color: '#f8fafc',
		marginBottom: 8,
	},
	filterInput: {
		borderWidth: 1,
		borderColor: '#374151',
		backgroundColor: '#1f2937',
		color: '#f9fafb',
		paddingHorizontal: 12,
		paddingVertical: 10,
		borderRadius: 14,
		marginBottom: 10,
	},
	switchRow: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	switchLabel: {
		color: '#cbd5e1',
		fontWeight: '600',
		fontSize: 14,
	},
	emptyState: {
		paddingHorizontal: 16,
		paddingVertical: 24,
		alignItems: 'center',
	},
	emptyText: {
		fontSize: 16,
		lineHeight: 22,
		color: '#d1d5db',
		textAlign: 'center',
	},
	listContent: {
		paddingHorizontal: 16,
		paddingBottom: 32,
		paddingTop: 6,
		flexGrow: 1,
	},
	statsRow: {
		marginTop: 6,
		paddingVertical: 8,
		flexDirection: 'row',
		justifyContent: 'space-between',
	},
	statsText: {
		color: '#9ca3af',
		fontSize: 12,
		fontWeight: '600',
	},
})
