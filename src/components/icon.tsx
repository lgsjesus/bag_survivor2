import { ComponentProps } from 'react'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name']

interface IconProps {
	name: IconName
	color: string
	size?: number
}

/** Único ponto de uso da biblioteca de ícones, para facilitar uma troca. */
export function Icon ({ name, color, size = 20 }: IconProps) {
	return <MaterialCommunityIcons name={name} color={color} size={size} />
}
