import { useCallback, useEffect, useMemo, useState } from 'react'
import {
	Alert,
	AppState,
	Linking,
	StatusBar,
	StyleSheet,
	View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { BagFilters, BagTab, EMPTY_FILTERS } from '../components/bag-tab'
import { BottomTabBar, TabName } from '../components/bottom-tab-bar'
import { DashboardTab } from '../components/dashboard-tab'
import { ItemFormModal } from '../components/item-form-modal'
import { ThemeColors } from '../constants/theme'
import { useTheme } from '../hooks/use-theme'
import {
	createOrUpdateItem,
	deleteItemById,
	listItems,
	updateItemById,
} from '../services/items-service'
import {
	checkAndNotifyAtOpen,
	isNotificationRuntimeSupported,
	requestPermissionForAlerts,
	shouldShowNotificationPermissionGuidance,
	syncScheduledAlerts,
} from '../services/notification-service'
import { Item, ItemInput } from '../types/models'

function showLoadError (err: unknown) {
	Alert.alert('Erro', (err as Error).message)
}

/** Resolve ao tocar em um botão: fechar o formulário antes fecharia o alerta. */
function showSettingsGuidance () {
	return new Promise<void>((resolve) => {
		Alert.alert(
			'Alertas desativados',
			'Para ser avisado sobre itens vencidos, ative as notificações do app nas configurações do sistema.',
			[
				{ text: 'Agora não', style: 'cancel', onPress: () => resolve() },
				{
					text: 'Abrir configurações',
					onPress: () => {
						Linking.openSettings().catch(() => {
							// fluxo não bloqueante
						})
						resolve()
					},
				},
			],
			{ cancelable: false },
		)
	})
}

export function HomeScreen () {
	const { colors, isDark } = useTheme()
	const styles = useMemo(() => createStyles(colors), [colors])
	const [activeTab, setActiveTab] = useState<TabName>('dashboard')
	const [items, setItems] = useState<Item[]>([])
	const [isLoaded, setIsLoaded] = useState(false)
	const [filters, setFilters] = useState<BagFilters>(EMPTY_FILTERS)
	const [isFormVisible, setIsFormVisible] = useState(false)
	const [editingItem, setEditingItem] = useState<Item | null>(null)

	const loadItems = useCallback(async (options?: { notifyOnOpen?: boolean }) => {
		const nextItems = await listItems()
		setItems(nextItems)
		setIsLoaded(true)

		try {
			if (options?.notifyOnOpen) {
				await checkAndNotifyAtOpen(nextItems)
			}
		} finally {
			syncScheduledAlerts(nextItems).catch(() => {
				// fluxo não bloqueante
			})
		}
	}, [])

	useEffect(() => {
		loadItems({ notifyOnOpen: true }).catch(showLoadError)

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

	useEffect(() => {
		// O dia ou a permissão podem ter mudado enquanto o app estava fora de foco
		const subscription = AppState.addEventListener('change', (state) => {
			if (state === 'active') {
				loadItems().catch(showLoadError)
			}
		})

		return () => subscription.remove()
	}, [loadItems])

	const handleOpenCreate = () => {
		setEditingItem(null)
		setIsFormVisible(true)
	}

	const handleSave = async (input: ItemInput) => {
		if (editingItem) {
			await updateItemById(editingItem.id, input)
		} else {
			await createOrUpdateItem(input)
		}

		if (input.hasExpiration) {
			try {
				const { shouldShowSettingsGuidance } = await requestPermissionForAlerts()
				if (shouldShowSettingsGuidance) {
					await showSettingsGuidance()
				}
			} catch {
				// fluxo não bloqueante: o item já foi salvo
			}
		}

		await loadItems()
	}

	const handleEdit = (item: Item) => {
		setEditingItem(item)
		setIsFormVisible(true)
	}

	const handleDelete = async (id: string) => {
		await deleteItemById(id)
		await loadItems()
	}

	const handleOpenBag = (nextFilters: BagFilters) => {
		setFilters(nextFilters)
		setActiveTab('bag')
	}

	return (
		<SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
			<StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

			<View style={styles.content}>
				{!isLoaded ? null : activeTab === 'dashboard' ? (
					<DashboardTab
						items={items}
						onCreate={handleOpenCreate}
						onEdit={handleEdit}
						onShowAttention={() =>
							handleOpenBag({ ...EMPTY_FILTERS, onlyAttention: true })
						}
						onShowAll={() => handleOpenBag(EMPTY_FILTERS)}
					/>
				) : (
					<BagTab
						items={items}
						filters={filters}
						onChangeFilters={setFilters}
						onCreate={handleOpenCreate}
						onEdit={handleEdit}
						onDelete={(id) => {
							handleDelete(id).catch(showLoadError)
						}}
					/>
				)}
			</View>

			<BottomTabBar activeTab={activeTab} onChange={setActiveTab} />

			<ItemFormModal
				visible={isFormVisible}
				editingItem={editingItem}
				onClose={() => setIsFormVisible(false)}
				onSave={handleSave}
			/>
		</SafeAreaView>
	)
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.bg.base,
	},
	content: {
		flex: 1,
	},
})
