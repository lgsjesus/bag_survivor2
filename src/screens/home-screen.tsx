import { useCallback, useEffect, useMemo, useState } from 'react'
import {
	Alert,
	FlatList,
	Pressable,
	SafeAreaView,
	StyleSheet,
	Text,
	View,
} from 'react-native'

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
	runDailyExpirationCheck,
	scheduleDailyReminder,
	shouldShowNotificationPermissionGuidance,
} from '../services/notification-service'
import { Item, ItemInput, SuggestedItem } from '../types/models'

export function HomeScreen () {
	const [items, setItems] = useState<Item[]>([])
	const [isFormVisible, setIsFormVisible] = useState(false)
	const [isSuggestionVisible, setIsSuggestionVisible] = useState(false)
	const [editingItem, setEditingItem] = useState<Item | null>(null)
	const [selectedSuggestion, setSelectedSuggestion] = useState<SuggestedItem | null>(
		null,
	)

	const loadItems = useCallback(async () => {
		const nextItems = await listItems()
		setItems(nextItems)
		await runDailyExpirationCheck(nextItems)
	}, [])

	useEffect(() => {
		loadItems().catch((err) => {
			Alert.alert('Erro', (err as Error).message)
		})

		scheduleDailyReminder()
			.then(async (granted) => {
				if (granted) {
					return
				}

				const shouldShow =
					await shouldShowNotificationPermissionGuidance()

				if (shouldShow) {
					Alert.alert(
						'Ative as notificações',
						'Permissão de notificação negada. Ative nas configurações do sistema para receber alertas de vencimento.',
					)
				}
			})
			.catch(() => {
				// fluxo não bloqueante
			})
	}, [loadItems])

	const summary = useMemo(() => buildSummary(items), [items])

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
		<SafeAreaView style={styles.container}>
			<View style={styles.header}>
				<Text style={styles.title}>Bag Survivor 2</Text>
				<Pressable onPress={handleOpenCreate} style={styles.primaryButton}>
					<Text style={styles.primaryButtonText}>Cadastrar Item</Text>
				</Pressable>
			</View>

			<View style={styles.summaryRow}>
				<View style={styles.summaryCard}>
					<Text style={styles.summaryLabel}>Total</Text>
					<Text style={styles.summaryValue}>{summary.total}</Text>
				</View>
				<View style={styles.summaryCard}>
					<Text style={styles.summaryLabel}>Vencendo</Text>
					<Text style={styles.summaryValue}>{summary.expiringSoon}</Text>
				</View>
				<View style={styles.summaryCard}>
					<Text style={styles.summaryLabel}>Vencidos</Text>
					<Text style={styles.summaryValue}>{summary.expired}</Text>
				</View>
			</View>

			{items.length === 0 ? (
				<View style={styles.emptyState}>
					<Text style={styles.emptyText}>
						Você ainda não cadastrou itens. Cadastre agora para montar sua
						mochila.
					</Text>
					<Pressable onPress={handleOpenCreate} style={styles.primaryButton}>
						<Text style={styles.primaryButtonText}>Cadastrar Item</Text>
					</Pressable>
				</View>
			) : (
				<FlatList
					data={items}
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
				/>
			)}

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
		backgroundColor: '#f8fafc',
	},
	header: {
		paddingHorizontal: 16,
		paddingTop: 8,
		paddingBottom: 10,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	title: {
		fontSize: 22,
		fontWeight: '800',
		color: '#0f172a',
	},
	primaryButton: {
		backgroundColor: '#1d4ed8',
		paddingHorizontal: 14,
		paddingVertical: 10,
		borderRadius: 8,
	},
	primaryButtonText: {
		color: '#fff',
		fontWeight: '700',
	},
	summaryRow: {
		flexDirection: 'row',
		gap: 8,
		paddingHorizontal: 16,
		marginBottom: 12,
	},
	summaryCard: {
		flex: 1,
		backgroundColor: '#fff',
		padding: 12,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: '#e2e8f0',
	},
	summaryLabel: {
		color: '#64748b',
		fontWeight: '600',
		fontSize: 12,
	},
	summaryValue: {
		marginTop: 4,
		fontSize: 20,
		fontWeight: '800',
		color: '#0f172a',
	},
	emptyState: {
		paddingHorizontal: 16,
		paddingVertical: 24,
		alignItems: 'flex-start',
		gap: 12,
	},
	emptyText: {
		fontSize: 16,
		lineHeight: 22,
		color: '#334155',
	},
	listContent: {
		paddingHorizontal: 16,
		paddingBottom: 24,
	},
})
