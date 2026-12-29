import { useMemo } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { radius, spacing, ThemeColors, typography } from '../constants/theme'
import { useTheme } from '../hooks/use-theme'
import { Icon, IconName } from './icon'

export type TabName = 'dashboard' | 'bag'

interface TabOption {
	name: TabName
	label: string
	icon: IconName
	activeIcon: IconName
}

const TABS: TabOption[] = [
	{
		name: 'dashboard',
		label: 'Início',
		icon: 'home-outline',
		activeIcon: 'home',
	},
	{
		name: 'bag',
		label: 'Mochila',
		icon: 'bag-personal-outline',
		activeIcon: 'bag-personal',
	},
]

interface BottomTabBarProps {
	activeTab: TabName
	onChange: (tab: TabName) => void
}

export function BottomTabBar ({ activeTab, onChange }: BottomTabBarProps) {
	const insets = useSafeAreaInsets()
	const { colors } = useTheme()
	const styles = useMemo(() => createStyles(colors), [colors])

	return (
		<View
			accessibilityRole='tablist'
			style={[styles.container, { paddingBottom: insets.bottom }]}
		>
			{TABS.map((tab) => {
				const isActive = tab.name === activeTab
				return (
					<Pressable
						key={tab.name}
						onPress={() => onChange(tab.name)}
						accessibilityRole='tab'
						accessibilityLabel={tab.label}
						accessibilityState={{ selected: isActive }}
						style={({ pressed }) => [styles.tab, pressed && styles.tabPressed]}
					>
						<View style={[styles.indicator, isActive && styles.indicatorActive]} />
						<Icon
							name={isActive ? tab.activeIcon : tab.icon}
							color={isActive ? colors.brand.default : colors.text.secondary}
							size={24}
						/>
						<Text style={[styles.label, isActive && styles.labelActive]}>
							{tab.label}
						</Text>
					</Pressable>
				)
			})}
		</View>
	)
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
	container: {
		flexDirection: 'row',
		backgroundColor: colors.bg.surface,
		borderTopWidth: 1,
		borderTopColor: colors.border.default,
	},
	tab: {
		flex: 1,
		minHeight: 56,
		paddingBottom: spacing.sm,
		alignItems: 'center',
		gap: 2,
	},
	tabPressed: {
		opacity: 0.7,
	},
	indicator: {
		width: 56,
		height: 3,
		marginBottom: spacing.xs,
		borderBottomLeftRadius: radius.sm,
		borderBottomRightRadius: radius.sm,
	},
	indicatorActive: {
		backgroundColor: colors.brand.default,
	},
	label: {
		fontSize: typography.xs,
		fontWeight: '500',
		color: colors.text.secondary,
	},
	labelActive: {
		fontWeight: '700',
		color: colors.brand.default,
	},
})
