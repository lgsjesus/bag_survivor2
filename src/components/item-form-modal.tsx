import { useEffect, useMemo, useState } from 'react'
import DateTimePicker, {
	DateTimePickerEvent,
} from '@react-native-community/datetimepicker'
import {
	Modal,
	Platform,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	Switch,
	TextInput,
	View,
} from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { categoryLabels } from '../constants/categories'
import { formatISODateToBR, toISODate } from '../utils/date'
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
	const insets = useSafeAreaInsets()
	const [name, setName] = useState('')
	const [category, setCategory] = useState<ItemCategory>('suprimentos')
	const [quantityText, setQuantityText] = useState('1')
	const [hasExpiration, setHasExpiration] = useState(true)
	const [expirationDate, setExpirationDate] = useState('')
	const [showDatePicker, setShowDatePicker] = useState(false)
	const [error, setError] = useState('')
	const [isSaving, setIsSaving] = useState(false)
	const minDate = useMemo(() => {
		const now = new Date()
		now.setHours(0, 0, 0, 0)
		return now
	}, [visible])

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
			setShowDatePicker(false)
			setError('')
			return
		}

		setName('')
		setCategory('suprimentos')
		setQuantityText('1')
		setHasExpiration(true)
		setExpirationDate(toISODate(new Date()))
		setShowDatePicker(false)
		setError('')
	}, [visible, editingItem])

	useEffect(() => {
		if (!selectedSuggestion || !visible || editingItem) {
			return
		}

		setName(selectedSuggestion.name)
		setCategory(selectedSuggestion.category)
	}, [selectedSuggestion, visible, editingItem])

	useEffect(() => {
		if (hasExpiration && !expirationDate) {
			setExpirationDate(toISODate(new Date()))
		}

		if (hasExpiration && expirationDate) {
			const parsedDate = new Date(expirationDate)
			if (!Number.isNaN(parsedDate.getTime()) && parsedDate.getTime() < minDate.getTime()) {
				setExpirationDate(toISODate(minDate))
			}
		}

		if (!hasExpiration) {
			setShowDatePicker(false)
		}
	}, [hasExpiration, expirationDate, minDate])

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

	const selectedExpirationDate = useMemo(() => {
		if (!expirationDate) {
			return minDate
		}

		const parsedDate = new Date(expirationDate)
		if (Number.isNaN(parsedDate.getTime())) {
			return minDate
		}

		if (parsedDate.getTime() < minDate.getTime()) {
			return minDate
		}

		return parsedDate
	}, [expirationDate, minDate])

	const handleDateChange = (
		event: DateTimePickerEvent,
		selectedDate?: Date,
	) => {
		if (Platform.OS === 'android') {
			setShowDatePicker(false)
		}

		if (event.type !== 'set' || !selectedDate) {
			return
		}

		setExpirationDate(toISODate(selectedDate))
	}

	const displayedExpirationDate = useMemo(() => {
		return formatISODateToBR(expirationDate)
	}, [expirationDate])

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
						placeholderTextColor='#cbd5e1'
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
							<Text style={styles.label}>Data de validade</Text>
							<Pressable
								onPress={() => setShowDatePicker(true)}
								style={styles.dateButton}
							>
								<Text style={styles.dateButtonText}>{displayedExpirationDate}</Text>
							</Pressable>

							{showDatePicker ? (
								Platform.OS === 'ios' ? (
									<View style={styles.datePickerWrap}>
										<DateTimePicker
											value={selectedExpirationDate}
											mode='date'
											display='default'
											onChange={handleDateChange}
											minimumDate={minDate}
										/>
										<Pressable
											onPress={() => setShowDatePicker(false)}
											style={styles.pickerDoneButton}
										>
											<Text style={styles.pickerDoneText}>Concluir</Text>
										</Pressable>
									</View>
								) : (
									<DateTimePicker
										value={selectedExpirationDate}
										mode='date'
										display='default'
										onChange={handleDateChange}
										minimumDate={minDate}
									/>
								)
							) : null}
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
		fontSize: 22,
		fontWeight: '800',
		color: '#f8fafc',
		marginBottom: 12,
	},
	label: {
		fontSize: 14,
		fontWeight: '600',
		color: '#e5e7eb',
		marginBottom: 8,
		marginTop: 10,
	},
	input: {
		borderWidth: 1,
		borderRadius: 12,
		paddingHorizontal: 12,
		paddingVertical: 10,
		borderColor: '#374151',
		backgroundColor: '#1f2937',
		color: '#f9fafb',
	},
	categoryWrap: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8,
	},
	categoryButton: {
		paddingVertical: 8,
		paddingHorizontal: 10,
		borderRadius: 999,
		backgroundColor: '#1f2937',
		borderWidth: 1,
		borderColor: '#374151',
	},
	categoryButtonActive: {
		backgroundColor: '#84cc16',
		borderColor: '#84cc16',
	},
	categoryText: {
		fontSize: 12,
		fontWeight: '600',
		color: '#f9fafb',
	},
	switchRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
	},
	errorText: {
		color: '#fca5a5',
		fontWeight: '600',
		marginTop: 8,
	},
	footer: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		paddingTop: 12,
	},
	primaryButton: {
		backgroundColor: '#84cc16',
		borderRadius: 999,
		paddingHorizontal: 18,
		paddingVertical: 12,
	},
	primaryText: {
		color: '#111827',
		fontWeight: '700',
	},
	secondaryButton: {
		borderWidth: 1,
		borderColor: '#374151',
		borderRadius: 999,
		paddingHorizontal: 18,
		paddingVertical: 12,
		backgroundColor: '#1f2937',
	},
	secondaryText: {
		fontWeight: '700',
		color: '#e5e7eb',
	},
	suggestionButton: {
		backgroundColor: '#1f2937',
		padding: 10,
		borderRadius: 999,
		borderWidth: 1,
		borderColor: '#374151',
		alignSelf: 'flex-start',
	},
	suggestionButtonText: {
		color: '#f9fafb',
		fontWeight: '700',
	},
	dateButton: {
		borderWidth: 1,
		borderColor: '#374151',
		backgroundColor: '#1f2937',
		borderRadius: 12,
		paddingHorizontal: 12,
		paddingVertical: 12,
	},
	dateButtonText: {
		color: '#f9fafb',
		fontWeight: '600',
	},
	datePickerWrap: {
		marginTop: 8,
		backgroundColor: '#1f2937',
		borderWidth: 1,
		borderColor: '#374151',
		borderRadius: 12,
		overflow: 'hidden',
		paddingVertical: 6,
		paddingHorizontal: 4,
	},
	pickerDoneButton: {
		alignSelf: 'flex-end',
		paddingHorizontal: 12,
		paddingVertical: 8,
	},
	pickerDoneText: {
		color: '#1d4ed8',
		fontWeight: '700',
	},
})
