import { useColorScheme } from 'react-native'

import { darkColors, lightColors } from '../constants/theme'

/** Tema ativo, conforme a configuração do aparelho. */
export function useTheme () {
	const isDark = useColorScheme() === 'dark'

	return {
		colors: isDark ? darkColors : lightColors,
		isDark,
	}
}
