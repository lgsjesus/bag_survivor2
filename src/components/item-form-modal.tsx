import { useEffect, useMemo, useState } from 'react'
import DateTimePicker, {
	DateTimePickerChangeEvent,
} from '@react-native-community/datetimepicker'
import {
	Modal,
	Platform,
	Pressable,
	ScrollView,
	StyleSheet,
	Switch,
	Text,
	TextInput,
	View,
} from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

import { categoryLabels } from '../constants/categories'
import { colors, radius, shadows, spacing, typography } from '../constants/theme'
import {
	ITEM_CATEGORIES,
	Item,
	ItemCategory,
	ItemInput,
	SuggestedItem,
} from '../types/models'
import { formatISODateToBR, parseISODate, toISODate } from '../utils/date'
import { SuggestionModal } from './suggestion-modal'

interface ItemFormModalProps {
	visible: boolean
	editingItem: Item | null
	onClose: () => void
	onSave: (input: ItemInput) => Promise<void>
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
	const [isSuggestionVisible, setIsSuggestionVisible] = useState(false)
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
		if (hasExpiration && !expirationDate) {
			setExpirationDate(toISODate(new Date()))
		}

		if (hasExpiration && expirationDate) {
			const parsedDate = parseISODate(expirationDate)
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

	const handleSelectSuggestion = (suggestion: SuggestedItem) => {
		setName(suggestion.name)
		setCategory(suggestion.category)
	}

	const handleStepQuantity = (delta: number) => {
		const current = parseIntSafe(quantityText)
		const next = Math.max(1, current + delta)
		setQuantityText(String(next))
	}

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

		const parsedDate = parseISODate(expirationDate)
		if (Number.isNaN(parsedDate.getTime())) {
			return minDate
		}

		if (parsedDate.getTime() < minDate.getTime()) {
			return minDate
		}

		return parsedDate
	}, [expirationDate, minDate])

	const handleDateChange = (
		_event: DateTimePickerChangeEvent,
		selectedDate: Date,
	) => {
		if (Platform.OS === 'android') {
			setShowDatePicker(false)
		}

		if (selectedDate) {
			setExpirationDate(toISODate(selectedDate))
		}
	}

	const handleDateDismiss = () => {
		if (Platform.OS === 'android') {
			setShowDatePicker(false)
		}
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
					{
						paddingTop: insets.top + spacing.sm,
						paddingBottom: Math.max(insets.bottom, spacing.md),
					},
				]}
				edges={['left', 'right']}
			>
				<View style={styles.modalHeader}>
					<View>
						<Text style={styles.title}>{title}</Text>
						<Text style={styles.subtitle}>
							{editingItem
								? 'Atualize os dados e validade do suprimento'
								: 'Adicione um novo item à sua mochila'}
						</Text>
					</View>
					<Pressable
						onPress={onClose}
						hitSlop={8}
						style={({ pressed }) => [
							styles.closeIconButton,
							pressed && { opacity: 0.75 },
						]}
					>
						<Text style={styles.closeIconText}>✕</Text>
					</Pressable>
				</View>

				<ScrollView
					style={styles.scrollArea}
					contentContainerStyle={styles.scrollContent}
					keyboardShouldPersistTaps='handled'
				>
					{!editingItem && (
						<Pressable
							onPress={() => setIsSuggestionVisible(true)}
							style={({ pressed }) => [
								styles.suggestionBanner,
								pressed && { opacity: 0.85 },
							]}
						>
							<View style={styles.suggestionTextWrap}>
								<Text style={styles.suggestionBannerTitle}>
									Catálogo de sugestões
								</Text>
								<Text style={styles.suggestionBannerSubtitle}>
									Escolha itens essenciais prontos para preencher
								</Text>
							</View>
							<View style={styles.suggestionBadge}>
								<Text style={styles.suggestionButtonText}>Sugerir Itens</Text>
							</View>
						</Pressable>
					)}

					<View style={styles.fieldGroup}>
						<Text style={styles.label}>NOME DO ITEM</Text>
						<TextInput
							value={name}
							onChangeText={setName}
							placeholder='Ex.: Água mineral (2L), Lanterna...'
							placeholderTextColor={colors.text.muted}
							style={styles.input}
						/>
					</View>

					<View style={styles.fieldGroup}>
						<Text style={styles.label}>CATEGORIA</Text>
						<View style={styles.categoryWrap}>
							{ITEM_CATEGORIES.map((itemCategory) => {
								const isActive = category === itemCategory
								return (
									<Pressable
										key={itemCategory}
										onPress={() => setCategory(itemCategory)}
										style={[
											styles.categoryButton,
											isActive && styles.categoryButtonActive,
										]}
									>
										<Text
											style={[
												styles.categoryText,
												isActive && styles.categoryTextActive,
											]}
										>
											{categoryLabels[itemCategory]}
										</Text>
									</Pressable>
								)
							})}
						</View>
					</View>

					<View style={styles.fieldGroup}>
						<Text style={styles.label}>QUANTIDADE</Text>
						<View style={styles.quantityRow}>
							<Pressable
								onPress={() => handleStepQuantity(-1)}
								style={({ pressed }) => [
									styles.stepperButton,
									pressed && { opacity: 0.75 },
								]}
							>
								<Text style={styles.stepperButtonText}>−</Text>
							</Pressable>
							<TextInput
								value={quantityText}
								onChangeText={setQuantityText}
								keyboardType='numeric'
								style={styles.quantityInput}
							/>
							<Pressable
								onPress={() => handleStepQuantity(1)}
								style={({ pressed }) => [
									styles.stepperButton,
									pressed && { opacity: 0.75 },
								]}
							>
								<Text style={styles.stepperButtonText}>+</Text>
							</Pressable>
						</View>
					</View>

					<View style={styles.expirationCard}>
						<Pressable
							onPress={() => setHasExpiration((prev) => !prev)}
							style={styles.switchRow}
						>
							<View style={styles.switchTextWrap}>
								<Text style={styles.switchTitle}>Possui validade?</Text>
								<Text style={styles.switchHint}>
									Ative para receber alertas antes de vencer
								</Text>
							</View>
							<Switch
								value={hasExpiration}
								onValueChange={setHasExpiration}
								trackColor={{
									false: colors.bg.elevated,
									true: colors.primary.default,
								}}
								thumbColor={
									hasExpiration ? colors.text.inverse : colors.text.primary
								}
							/>
						</Pressable>

						{hasExpiration && (
							<View style={styles.dateSection}>
								<Text style={styles.label}>DATA DE VALIDADE</Text>
								<Pressable
									onPress={() => setShowDatePicker(true)}
									style={({ pressed }) => [
										styles.dateButton,
										pressed && { opacity: 0.85 },
									]}
								>
									<Text style={styles.dateButtonText}>
										{displayedExpirationDate}
									</Text>
									<Text style={styles.dateButtonAction}>Alterar data</Text>
								</Pressable>

								{showDatePicker ? (
									Platform.OS === 'ios' ? (
										<View style={styles.datePickerWrap}>
											<DateTimePicker
												value={selectedExpirationDate}
												mode='date'
												display='default'
												onValueChange={handleDateChange}
												onDismiss={handleDateDismiss}
												minimumDate={minDate}
												themeVariant='dark'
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
											onValueChange={handleDateChange}
											onDismiss={handleDateDismiss}
											minimumDate={minDate}
										/>
									)
								) : null}
							</View>
						)}
					</View>

					{error ? (
						<View style={styles.errorBox}>
							<Text style={styles.errorText}>{error}</Text>
						</View>
					) : null}
				</ScrollView>

				<View style={styles.footer}>
					<Pressable
						onPress={onClose}
						style={({ pressed }) => [
							styles.secondaryButton,
							pressed && { opacity: 0.8 },
						]}
					>
						<Text style={styles.secondaryText}>Cancelar</Text>
					</Pressable>
					<Pressable
						onPress={handleSave}
						disabled={isSaving}
						style={({ pressed }) => [
							styles.primaryButton,
							pressed && styles.primaryButtonPressed,
							isSaving && { opacity: 0.6 },
						]}
					>
						<Text style={styles.primaryText}>
							{isSaving ? 'Salvando...' : 'Salvar Item'}
						</Text>
					</Pressable>
				</View>
			</SafeAreaView>

			{/* Dentro do Modal: como irmão, o iOS só o abriria após fechar este */}
			<SuggestionModal
				visible={isSuggestionVisible}
				onClose={() => setIsSuggestionVisible(false)}
				onSelect={handleSelectSuggestion}
			/>
		</Modal>
	)
}

const styles = StyleSheet.create({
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
		width: 36,
		height: 36,
		borderRadius: radius.full,
		backgroundColor: colors.bg.elevated,
		alignItems: 'center',
		justifyContent: 'center',
	},
	closeIconText: {
		fontSize: typography.sm,
		fontWeight: '700',
		color: colors.text.primary,
	},
	scrollArea: {
		flex: 1,
	},
	scrollContent: {
		paddingHorizontal: spacing.lg,
		paddingTop: spacing.lg,
		paddingBottom: spacing.xl,
		gap: spacing.xl,
	},
	suggestionBanner: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		backgroundColor: colors.primary.subtle,
		borderWidth: 1,
		borderColor: colors.border.accent,
		borderRadius: radius.lg,
		padding: spacing.lg,
		gap: spacing.md,
	},
	suggestionTextWrap: {
		flex: 1,
	},
	suggestionBannerTitle: {
		fontSize: typography.sm,
		fontWeight: '700',
		color: colors.primary.text,
	},
	suggestionBannerSubtitle: {
		fontSize: typography.xs,
		color: colors.text.secondary,
		marginTop: 2,
	},
	suggestionBadge: {
		backgroundColor: colors.bg.surface,
		borderWidth: 1,
		borderColor: colors.border.accent,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
		borderRadius: radius.full,
	},
	suggestionButtonText: {
		color: colors.primary.text,
		fontSize: typography.xs,
		fontWeight: '700',
	},
	fieldGroup: {
		gap: spacing.sm,
	},
	label: {
		fontSize: typography.xs,
		fontWeight: '600',
		color: colors.text.secondary,
		letterSpacing: 0.6,
	},
	input: {
		borderWidth: 1,
		borderRadius: radius.md,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.md,
		minHeight: 48,
		borderColor: colors.border.default,
		backgroundColor: colors.bg.surface,
		color: colors.text.primary,
		fontSize: typography.base,
	},
	categoryWrap: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.sm,
	},
	categoryButton: {
		paddingVertical: spacing.sm + 2,
		paddingHorizontal: spacing.lg,
		borderRadius: radius.full,
		backgroundColor: colors.bg.surface,
		borderWidth: 1,
		borderColor: colors.border.default,
	},
	categoryButtonActive: {
		backgroundColor: colors.primary.default,
		borderColor: colors.primary.default,
	},
	categoryText: {
		fontSize: typography.sm,
		fontWeight: '500',
		color: colors.text.primary,
	},
	categoryTextActive: {
		color: colors.text.inverse,
		fontWeight: '700',
	},
	quantityRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: spacing.sm,
	},
	stepperButton: {
		width: 48,
		height: 48,
		borderRadius: radius.md,
		backgroundColor: colors.bg.surface,
		borderWidth: 1,
		borderColor: colors.border.default,
		alignItems: 'center',
		justifyContent: 'center',
	},
	stepperButtonText: {
		fontSize: typography.xl,
		fontWeight: '600',
		color: colors.text.primary,
	},
	quantityInput: {
		flex: 1,
		height: 48,
		borderWidth: 1,
		borderRadius: radius.md,
		paddingHorizontal: spacing.lg,
		borderColor: colors.border.default,
		backgroundColor: colors.bg.surface,
		color: colors.text.primary,
		fontSize: typography.lg,
		fontWeight: '700',
		textAlign: 'center',
	},
	expirationCard: {
		backgroundColor: colors.bg.surface,
		borderWidth: 1,
		borderColor: colors.border.default,
		borderRadius: radius.lg,
		padding: spacing.lg,
		gap: spacing.lg,
	},
	switchRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		gap: spacing.md,
	},
	switchTextWrap: {
		flex: 1,
	},
	switchTitle: {
		fontSize: typography.base,
		fontWeight: '600',
		color: colors.text.primary,
	},
	switchHint: {
		fontSize: typography.xs,
		color: colors.text.secondary,
		marginTop: 2,
	},
	dateSection: {
		paddingTop: spacing.md,
		borderTopWidth: 1,
		borderTopColor: colors.border.default,
		gap: spacing.sm,
	},
	dateButton: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		borderWidth: 1,
		borderColor: colors.border.default,
		backgroundColor: colors.bg.base,
		borderRadius: radius.md,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.md,
		minHeight: 48,
	},
	dateButtonText: {
		color: colors.text.primary,
		fontSize: typography.base,
		fontWeight: '600',
	},
	dateButtonAction: {
		color: colors.primary.text,
		fontSize: typography.xs,
		fontWeight: '600',
	},
	datePickerWrap: {
		marginTop: spacing.xs,
		backgroundColor: colors.bg.base,
		borderWidth: 1,
		borderColor: colors.border.default,
		borderRadius: radius.md,
		overflow: 'hidden',
		paddingVertical: spacing.sm,
		paddingHorizontal: spacing.xs,
	},
	pickerDoneButton: {
		alignSelf: 'flex-end',
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
	},
	pickerDoneText: {
		color: colors.primary.text,
		fontSize: typography.sm,
		fontWeight: '700',
	},
	errorBox: {
		backgroundColor: colors.danger.bg,
		borderWidth: 1,
		borderColor: colors.danger.border,
		borderRadius: radius.md,
		padding: spacing.md,
	},
	errorText: {
		color: colors.danger.text,
		fontSize: typography.sm,
		fontWeight: '600',
	},
	footer: {
		flexDirection: 'row',
		gap: spacing.md,
		paddingHorizontal: spacing.lg,
		paddingTop: spacing.md,
		borderTopWidth: 1,
		borderTopColor: colors.border.default,
		backgroundColor: colors.bg.surface,
	},
	secondaryButton: {
		minHeight: 48,
		borderWidth: 1,
		borderColor: colors.border.default,
		borderRadius: radius.full,
		paddingHorizontal: spacing.xl,
		backgroundColor: colors.bg.elevated,
		alignItems: 'center',
		justifyContent: 'center',
	},
	secondaryText: {
		fontSize: typography.base,
		fontWeight: '600',
		color: colors.text.primary,
	},
	primaryButton: {
		flex: 1,
		minHeight: 48,
		backgroundColor: colors.primary.default,
		borderRadius: radius.full,
		paddingHorizontal: spacing.xl,
		alignItems: 'center',
		justifyContent: 'center',
		...shadows.sm,
	},
	primaryButtonPressed: {
		backgroundColor: colors.primary.pressed,
	},
	primaryText: {
		color: colors.text.inverse,
		fontSize: typography.base,
		fontWeight: '700',
	},
})
