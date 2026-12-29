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
import { radius, spacing, ThemeColors, typography } from '../constants/theme'
import { useTheme } from '../hooks/use-theme'
import {
	ITEM_CATEGORIES,
	Item,
	ItemCategory,
	ItemInput,
	SuggestedItem,
} from '../types/models'
import { formatISODateToBR, parseISODate, toISODate } from '../utils/date'
import { FilterChip } from './filter-chip'
import { Icon } from './icon'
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
	const { colors, isDark } = useTheme()
	const styles = useMemo(() => createStyles(colors), [colors])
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

		if (!hasExpiration) {
			setShowDatePicker(false)
		}
	}, [hasExpiration, expirationDate])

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

	const isExpirationPast =
		hasExpiration &&
		expirationDate.length > 0 &&
		parseISODate(expirationDate).getTime() < minDate.getTime()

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

	const handleConfirmDate = () => {
		// Confirmar sem mover o seletor vale para a data que ele está mostrando
		setExpirationDate(toISODate(selectedExpirationDate))
		setShowDatePicker(false)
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
					<View style={styles.headerTextWrap}>
						<Text accessibilityRole='header' style={styles.title}>{title}</Text>
						<Text style={styles.subtitle}>
							{editingItem
								? 'Atualize os dados e validade do suprimento'
								: 'Adicione um novo item à sua mochila'}
						</Text>
					</View>
					<Pressable
						onPress={onClose}
						accessibilityRole='button'
						accessibilityLabel='Fechar'
						style={({ pressed }) => [
							styles.closeIconButton,
							pressed && { opacity: 0.75 },
						]}
					>
						<Icon name='close' color={colors.text.primary} />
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
							accessibilityRole='button'
							style={({ pressed }) => [
								styles.suggestionBanner,
								pressed && { opacity: 0.85 },
							]}
						>
							<Icon
								name='lightbulb-on-outline'
								color={colors.brand.default}
								size={26}
							/>
							<View style={styles.suggestionTextWrap}>
								<Text style={styles.suggestionBannerTitle}>
									Catálogo de sugestões
								</Text>
								<Text style={styles.suggestionBannerSubtitle}>
									Escolha itens essenciais prontos para preencher
								</Text>
							</View>
							<Icon name='chevron-right' color={colors.brand.default} size={24} />
						</Pressable>
					)}

					<View style={styles.fieldGroup}>
						<Text style={styles.label}>Nome do item</Text>
						<TextInput
							value={name}
							onChangeText={setName}
							accessibilityLabel='Nome do item'
							placeholder='Ex.: Água mineral (2L), Lanterna...'
							placeholderTextColor={colors.text.muted}
							style={styles.input}
						/>
					</View>

					<View style={styles.fieldGroup}>
						<Text style={styles.label}>Categoria</Text>
						<View style={styles.categoryWrap}>
							{ITEM_CATEGORIES.map((itemCategory) => (
								<FilterChip
									key={itemCategory}
									label={categoryLabels[itemCategory]}
									isActive={category === itemCategory}
									onPress={() => setCategory(itemCategory)}
								/>
							))}
						</View>
					</View>

					<View style={styles.fieldGroup}>
						<Text style={styles.label}>Quantidade</Text>
						<View style={styles.quantityRow}>
							<Pressable
								onPress={() => handleStepQuantity(-1)}
								accessibilityRole='button'
								accessibilityLabel='Diminuir quantidade'
								style={({ pressed }) => [
									styles.stepperButton,
									pressed && { opacity: 0.75 },
								]}
							>
								<Icon name='minus' color={colors.text.primary} size={22} />
							</Pressable>
							<TextInput
								value={quantityText}
								onChangeText={setQuantityText}
								keyboardType='numeric'
								accessibilityLabel='Quantidade'
								style={styles.quantityInput}
							/>
							<Pressable
								onPress={() => handleStepQuantity(1)}
								accessibilityRole='button'
								accessibilityLabel='Aumentar quantidade'
								style={({ pressed }) => [
									styles.stepperButton,
									pressed && { opacity: 0.75 },
								]}
							>
								<Icon name='plus' color={colors.text.primary} size={22} />
							</Pressable>
						</View>
					</View>

					<View style={styles.expirationCard}>
						<Pressable
							onPress={() => setHasExpiration((prev) => !prev)}
							accessible={false}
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
								accessibilityLabel='Possui validade'
								trackColor={{
									false: colors.text.muted,
									true: colors.brand.default,
								}}
								thumbColor={
									hasExpiration ? colors.brand.onBrand : colors.bg.surface
								}
							/>
						</Pressable>

						{hasExpiration && (
							<View style={styles.dateSection}>
								<Text style={styles.label}>Data de validade</Text>
								<Pressable
									onPress={() => setShowDatePicker(true)}
									accessibilityRole='button'
									accessibilityLabel={`Data de validade: ${displayedExpirationDate}`}
									accessibilityHint='Abre o seletor de data'
									style={({ pressed }) => [
										styles.dateButton,
										isExpirationPast && styles.dateButtonExpired,
										pressed && { opacity: 0.85 },
									]}
								>
									<Icon name='calendar' color={colors.text.secondary} size={22} />
									<Text style={styles.dateButtonText}>
										{displayedExpirationDate}
									</Text>
									<Text style={styles.dateButtonAction}>Alterar data</Text>
								</Pressable>

								{isExpirationPast && (
									<Text style={styles.expiredText}>
										Item vencido: informe a nova validade
									</Text>
								)}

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
												themeVariant={isDark ? 'dark' : 'light'}
											/>
											<Pressable
												onPress={handleConfirmDate}
												accessibilityRole='button'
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
						<View accessibilityRole='alert' style={styles.errorBox}>
							<Text style={styles.errorText}>{error}</Text>
						</View>
					) : null}
				</ScrollView>

				<View style={styles.footer}>
					<Pressable
						onPress={onClose}
						accessibilityRole='button'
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
						accessibilityRole='button'
						accessibilityState={{ disabled: isSaving }}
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

const createStyles = (colors: ThemeColors) => StyleSheet.create({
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
	headerTextWrap: {
		flex: 1,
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
		width: 40,
		height: 40,
		borderRadius: radius.full,
		backgroundColor: colors.bg.elevated,
		alignItems: 'center',
		justifyContent: 'center',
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
		backgroundColor: colors.brand.subtle,
		borderWidth: 1,
		borderColor: colors.border.brand,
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
		color: colors.brand.default,
	},
	suggestionBannerSubtitle: {
		fontSize: typography.xs,
		color: colors.text.secondary,
		marginTop: 2,
	},
	fieldGroup: {
		gap: spacing.sm,
	},
	label: {
		fontSize: typography.sm,
		fontWeight: '600',
		color: colors.text.primary,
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
		gap: spacing.sm,
		borderWidth: 1,
		borderColor: colors.border.default,
		backgroundColor: colors.bg.base,
		borderRadius: radius.md,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.md,
		minHeight: 48,
	},
	dateButtonExpired: {
		borderColor: colors.status.expired.text,
	},
	expiredText: {
		fontSize: typography.sm,
		fontWeight: '600',
		color: colors.status.expired.text,
	},
	dateButtonText: {
		flex: 1,
		color: colors.text.primary,
		fontSize: typography.base,
		fontWeight: '600',
	},
	dateButtonAction: {
		color: colors.brand.default,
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
		minHeight: 40,
		justifyContent: 'center',
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
	},
	pickerDoneText: {
		color: colors.brand.default,
		fontSize: typography.sm,
		fontWeight: '700',
	},
	errorBox: {
		backgroundColor: colors.status.expired.bg,
		borderWidth: 1,
		borderColor: colors.status.expired.border,
		borderRadius: radius.md,
		padding: spacing.md,
	},
	errorText: {
		color: colors.status.expired.text,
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
		borderRadius: radius.md,
		paddingHorizontal: spacing.xl,
		backgroundColor: colors.bg.surface,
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
		backgroundColor: colors.action.default,
		borderRadius: radius.md,
		paddingHorizontal: spacing.xl,
		alignItems: 'center',
		justifyContent: 'center',
	},
	primaryButtonPressed: {
		backgroundColor: colors.action.pressed,
	},
	primaryText: {
		color: colors.action.onAction,
		fontSize: typography.base,
		fontWeight: '700',
	},
})
