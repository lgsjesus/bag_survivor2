import { useEffect, useState } from 'react'
import {
	FlatList,
	Modal,
	Pressable,
	StyleSheet,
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
		<Modal visible={visible} animationType='slide' onRequestClose={onClose}>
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
		backgroundColor: '#fff',
		paddingTop: 56,
		paddingHorizontal: 16,
	},
	title: {
		fontSize: 20,
		fontWeight: '700',
		marginBottom: 12,
	},
	input: {
		borderWidth: 1,
		borderColor: '#d4d4d8',
		borderRadius: 8,
		paddingHorizontal: 12,
		paddingVertical: 10,
		marginBottom: 12,
	},
	itemButton: {
		paddingVertical: 12,
		borderBottomWidth: 1,
		borderBottomColor: '#f1f5f9',
	},
	itemTitle: {
		fontSize: 16,
		fontWeight: '600',
	},
	itemCategory: {
		fontSize: 13,
		color: '#64748b',
		marginTop: 2,
	},
	secondaryButton: {
		marginTop: 16,
		alignSelf: 'center',
		padding: 12,
	},
	secondaryButtonText: {
		fontWeight: '600',
		color: '#334155',
	},
})
