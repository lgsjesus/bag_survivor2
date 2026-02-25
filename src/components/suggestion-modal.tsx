import { useEffect, useState } from 'react'
import {
	FlatList,
	Modal,
	Platform,
	Pressable,
	StyleSheet,
	StatusBar,
	Text,
	TextInput,
	View,
} from 'react-native'

import { listSuggestedItems } from '../services/items-service'
import { SuggestedItem } from '../types/models'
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
	const [search, setSearch] = useState('')
	const [items, setItems] = useState<SuggestedItem[]>([])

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

	return (
		<Modal
			visible={visible}
			animationType='slide'
			onRequestClose={onClose}
			statusBarTranslucent
		>
			<View style={styles.container}>
				<Text style={styles.title}>Sugerir Itens</Text>
				<TextInput
					value={search}
					onChangeText={setSearch}
					placeholder='Buscar sugestão'
					style={styles.input}
				/>
				<FlatList
					data={items}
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
							<Text style={styles.itemCategory}>
								{categoryLabels[item.category]}
							</Text>
						</Pressable>
					)}
				/>
				<Pressable onPress={onClose} style={styles.secondaryButton}>
					<Text style={styles.secondaryButtonText}>Fechar</Text>
				</Pressable>
			</View>
		</Modal>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#111827',
		paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 22 : 22,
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
		borderColor: '#374151',
		borderRadius: 12,
		paddingHorizontal: 12,
		paddingVertical: 10,
		marginBottom: 12,
		backgroundColor: '#1f2937',
		color: '#f9fafb',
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
