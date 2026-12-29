/** Formata a data como `YYYY-MM-DD` no fuso local. */
export function toISODate (date: Date) {
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')

	return `${year}-${month}-${day}`
}

/**
 * Converte `YYYY-MM-DD` em meia-noite no fuso local.
 * `new Date('YYYY-MM-DD')` usaria UTC e poderia mudar o dia.
 */
export function parseISODate (dateString: string) {
	const [year, month, day] = dateString.split('-').map(Number)
	return new Date(year, month - 1, day)
}

export function formatISODateToBR (dateString: string) {
	if (!dateString) {
		return ''
	}

	const [year, month, day] = dateString.split('-')
	if (!year || !month || !day) {
		return dateString
	}

	return `${day}/${month}/${year}`
}

export function formatDate (dateString: string | null) {
	if (!dateString) {
		return 'Sem validade'
	}

	const date = parseISODate(dateString)
	if (Number.isNaN(date.getTime())) {
		return 'Data inválida'
	}

	return new Intl.DateTimeFormat('pt-BR').format(date)
}

export function isTodayOrFuture (dateString: string) {
	const today = new Date()
	today.setHours(0, 0, 0, 0)

	const date = parseISODate(dateString)

	return date.getTime() >= today.getTime()
}

export function isTodayOrPast (dateString: string) {
	const today = new Date()
	today.setHours(0, 0, 0, 0)

	const date = parseISODate(dateString)

	return date.getTime() <= today.getTime()
}

export function hasReachedTimeOfDay (hour: number, minute: number) {
	const now = new Date()
	const target = new Date(now)
	target.setHours(hour, minute, 0, 0)

	return now.getTime() >= target.getTime()
}
