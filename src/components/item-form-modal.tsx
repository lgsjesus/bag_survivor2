import { useEffect, useMemo, useState } from 'react'
import {
	Modal,
	Pressable,
	ScrollView,
	StyleSheet,
	Switch,
	Text,
	TextInput,
	View,
} from 'react-native'

import { categoryLabels } from '../constants/categories'
import {
	ITEM_CATEGORIES,
	Item,
	ItemCategory,
	ItemInput,
	SuggestedItem,
} from '../types/models'

interface ItemFormModalProps {
	visible: boolean
	editingItem: Item | null
	onClose: () => void
	onSave: (input: ItemInput) => Promise<void>
	onOpenSuggestions: () => void
	selectedSuggestion: SuggestedItem | null
}

function parseIntSafe (value: string) {
	const parsed = Number.parseInt(value, 10)
	if (Number.isNaN(parsed)) {
		return 0
	}

	return parsed
}

export function ItemFormModal ({
	visible,
	editingItem,
	onClose,
	onSave,
	onOpenSuggestions,
	selectedSuggestion,
}: ItemFormModalProps) {
	const [name, setName] = useState('')
	const [category, setCategory] = useState<ItemCategory>('suprimentos')
	const [quantityText, setQuantityText] = useState('1')
	const [hasExpiration, setHasExpiration] = useState(true)
	const [expirationDate, setExpirationDate] = useState('')
	const [error, setError] = useState('')
	const [isSaving, setIsSaving] = useState(false)

	useEffect(() => {
		if (!visible) {
			return
		}

		if (editingItem) {
			setName(editingItem.name)
			setCategory(editingItem.category)
			setQuantityText(String(editingItem.quantity))
			setHasExpiration(editingItem.hasExpiration)
			setExpirationDate(editingItem.expirationDate ?? '')
			setError('')
			return
		}

		setName('')
		setCategory('suprimentos')
		setQuantityText('1')
		setHasExpiration(true)
		setExpirationDate('')
		setError('')
	}, [visible, editingItem])

	useEffect(() => {
		if (!selectedSuggestion || !visible || editingItem) {
			return
		}

		setName(selectedSuggestion.name)
		setCategory(selectedSuggestion.category)
	}, [selectedSuggestion, visible, editingItem])

	const title = useMemo(() => {
		return editingItem ? 'Editar Item' : 'Cadastrar Item'
	}, [editingItem])

	const handleSave = async () => {
		setError('')
		setIsSaving(true)

		const payload: ItemInput = {
			name,
			category,
			quantity: parseIntSafe(quantityText),
			hasExpiration,
			expirationDate: hasExpiration ? expirationDate : null,
		}

		try {
			await onSave(payload)
			onClose()
		} catch (err) {
			setError((err as Error).message)
		} finally {
			setIsSaving(false)
		}
	}

	return (
		<Modal visible={visible} animationType='slide' onRequestClose={onClose}>
			<View style={styles.container}>
				<Text style={styles.title}>{title}</Text>
				<ScrollView>
					<Pressable onPress={onOpenSuggestions} style={styles.suggestionButton}>
						<Text style={styles.suggestionButtonText}>Sugerir Itens</Text>
					</Pressable>

					<Text style={styles.label}>Nome do item</Text>
					<TextInput
						value={name}
						onChangeText={setName}
						placeholder='Ex.: Água'
						style={styles.input}
					/>

					<Text style={styles.label}>Categoria</Text>
					<View style={styles.categoryWrap}>
						{ITEM_CATEGORIES.map((itemCategory) => (
							<Pressable
								key={itemCategory}
								onPress={() => setCategory(itemCategory)}
								style={[
									styles.categoryButton,
									category === itemCategory && styles.categoryButtonActive,
								]}
							>
								<Text style={styles.categoryText}>
									{categoryLabels[itemCategory]}
								</Text>
							</Pressable>
						))}
					</View>

					<Text style={styles.label}>Quantidade</Text>
					<TextInput
						value={quantityText}
						onChangeText={setQuantityText}
						keyboardType='numeric'
						style={styles.input}
					/>

					<View style={styles.switchRow}>
						<Text style={styles.label}>Possui validade?</Text>
						<Switch value={hasExpiration} onValueChange={setHasExpiration} />
					</View>

					{hasExpiration && (
						<>
							<Text style={styles.label}>Data de validade (AAAA-MM-DD)</Text>
							<TextInput
								value={expirationDate}
								onChangeText={setExpirationDate}
								placeholder='2026-12-31'
								style={styles.input}
							/>
						</>
					)}

					{error ? <Text style={styles.errorText}>{error}</Text> : null}
				</ScrollView>

				<View style={styles.footer}>
					<Pressable onPress={onClose} style={styles.secondaryButton}>
						<Text style={styles.secondaryText}>Cancelar</Text>
					</Pressable>
					<Pressable
						onPress={handleSave}
						disabled={isSaving}
						style={styles.primaryButton}
					>
						<Text style={styles.primaryText}>
							{isSaving ? 'Salvando...' : 'Salvar'}
						</Text>
					</Pressable>
				</View>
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
		paddingBottom: 12,
	},
	title: {
		fontSize: 22,
		fontWeight: '700',
		marginBottom: 12,
	},
	label: {
		fontSize: 14,
		fontWeight: '600',
		color: '#1f2937',
		marginBottom: 8,
		marginTop: 10,
	},
	input: {
		borderWidth: 1,
		borderColor: '#d4d4d8',
		borderRadius: 8,
		paddingHorizontal: 12,
		paddingVertical: 10,
	},
	categoryWrap: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8,
	},
	categoryButton: {
		paddingVertical: 8,
		paddingHorizontal: 10,
		borderRadius: 16,
		backgroundColor: '#f1f5f9',
	},
	categoryButtonActive: {
		backgroundColor: '#bfdbfe',
	},
	categoryText: {
		fontSize: 12,
		fontWeight: '600',
		color: '#0f172a',
	},
	switchRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
	},
	errorText: {
		color: '#b91c1c',
		fontWeight: '600',
		marginTop: 8,
	},
	footer: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		paddingTop: 12,
	},
	primaryButton: {
		backgroundColor: '#1d4ed8',
		borderRadius: 8,
		paddingHorizontal: 18,
		paddingVertical: 12,
	},
	primaryText: {
		color: '#fff',
		fontWeight: '700',
	},
	secondaryButton: {
		borderWidth: 1,
		borderColor: '#d4d4d8',
		borderRadius: 8,
		paddingHorizontal: 18,
		paddingVertical: 12,
	},
	secondaryText: {
		fontWeight: '700',
		color: '#334155',
	},
	suggestionButton: {
		backgroundColor: '#e2e8f0',
		padding: 10,
		borderRadius: 8,
		alignSelf: 'flex-start',
	},
	suggestionButtonText: {
		color: '#1e293b',
		fontWeight: '700',
	},
})
