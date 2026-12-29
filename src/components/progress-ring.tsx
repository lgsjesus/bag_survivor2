import { useMemo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'

import { ThemeColors, typography } from '../constants/theme'
import { useTheme } from '../hooks/use-theme'

const SIZE = 160
const STROKE_WIDTH = 14
const RING_RADIUS = (SIZE - STROKE_WIDTH) / 2
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

interface ProgressRingProps {
	percent: number
	label: string
}

export function ProgressRing ({ percent, label }: ProgressRingProps) {
	const { colors } = useTheme()
	const styles = useMemo(() => createStyles(colors), [colors])

	return (
		<View
			accessible
			accessibilityRole='progressbar'
			accessibilityLabel={`Mochila ${percent}% ${label}`}
			accessibilityValue={{ min: 0, max: 100, now: percent }}
			style={styles.container}
		>
			<Svg width={SIZE} height={SIZE} style={styles.ring}>
				<Circle
					cx={SIZE / 2}
					cy={SIZE / 2}
					r={RING_RADIUS}
					stroke={colors.bg.elevated}
					strokeWidth={STROKE_WIDTH}
					fill='none'
				/>
				{percent > 0 && (
					<Circle
						cx={SIZE / 2}
						cy={SIZE / 2}
						r={RING_RADIUS}
						stroke={colors.brand.default}
						strokeWidth={STROKE_WIDTH}
						strokeDasharray={CIRCUMFERENCE}
						strokeDashoffset={CIRCUMFERENCE * (1 - percent / 100)}
						fill='none'
					/>
				)}
			</Svg>
			<Text style={styles.percent} maxFontSizeMultiplier={1.3}>
				{percent}%
			</Text>
			<Text style={styles.label} maxFontSizeMultiplier={1.3}>
				{label}
			</Text>
		</View>
	)
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
	container: {
		width: SIZE,
		height: SIZE,
		alignItems: 'center',
		justifyContent: 'center',
	},
	ring: {
		position: 'absolute',
		// O traço começa no topo, e não à direita
		transform: [{ rotate: '-90deg' }],
	},
	percent: {
		fontSize: typography.display,
		fontWeight: '700',
		color: colors.brand.default,
	},
	label: {
		fontSize: typography.sm,
		fontWeight: '600',
		textTransform: 'uppercase',
		color: colors.brand.default,
	},
})
