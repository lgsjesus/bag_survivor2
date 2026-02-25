import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'

import { categoryLabels } from '../constants/categories'
import { Item } from '../types/models'
import { formatDate } from '../utils/date'
import { getItemStatus } from '../utils/item-status'

interface ItemCardProps {
	item: Item
	onEdit: (item: Item) => void
	onDelete: (id: string) => void
}

export function ItemCard ({ item, onEdit, onDelete }: ItemCardProps) {
	const status = getItemStatus(item)

	const handleDelete = () => {
		Alert.alert(
			'Remover item',
			'Deseja remover este item da mochila?',
			[
				{ text: 'Cancelar', style: 'cancel' },
				{
					text: 'Remover',
					style: 'destructive',
					onPress: () => onDelete(item.id),
				},
			],
		)
	}

	return (
		<View style={styles.card}>
			<Text style={styles.name}>{item.name}</Text>
			<Text style={styles.meta}>{categoryLabels[item.category]}</Text>
			<Text style={styles.meta}>Quantidade: {item.quantity}</Text>
			<Text style={styles.meta}>Validade: {formatDate(item.expirationDate)}</Text>
			<Text
				style={[
					styles.badge,
					status.label === 'vencido' && styles.badgeExpired,
					status.label === 'vencendo' && styles.badgeSoon,
				]}
			>
				{status.text}
			</Text>

			<View style={styles.actions}>
				<Pressable onPress={() => onEdit(item)} style={styles.editButton}>
					<Text style={styles.editText}>Editar</Text>
				</Pressable>
				<Pressable onPress={handleDelete} style={styles.deleteButton}>
					<Text style={styles.deleteText}>Excluir</Text>
				</Pressable>
			</View>
		</View>
	)
}

const styles = StyleSheet.create({
	card: {
		backgroundColor: '#fff',
		padding: 12,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: '#e2e8f0',
		marginBottom: 10,
	},
	name: {
		fontSize: 16,
		fontWeight: '700',
		color: '#111827',
	},
	meta: {
		fontSize: 13,
		color: '#475569',
		marginTop: 4,
	},
	badge: {
		alignSelf: 'flex-start',
		marginTop: 8,
		backgroundColor: '#dcfce7',
		color: '#166534',
		paddingVertical: 4,
		paddingHorizontal: 8,
		borderRadius: 10,
		fontWeight: '600',
	},
	badgeSoon: {
		backgroundColor: '#fef3c7',
		color: '#92400e',
	},
	badgeExpired: {
		backgroundColor: '#fee2e2',
		color: '#991b1b',
	},
	actions: {
		marginTop: 10,
		flexDirection: 'row',
		gap: 8,
	},
	editButton: {
		paddingVertical: 8,
		paddingHorizontal: 12,
		borderRadius: 8,
		backgroundColor: '#dbeafe',
	},
	editText: {
		fontWeight: '700',
		color: '#1d4ed8',
	},
	deleteButton: {
		paddingVertical: 8,
		paddingHorizontal: 12,
		borderRadius: 8,
		backgroundColor: '#fee2e2',
	},
	deleteText: {
		fontWeight: '700',
		color: '#991b1b',
	},
})
