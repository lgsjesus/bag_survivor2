export function toISODate (date: Date) {
	return date.toISOString().slice(0, 10)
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

	const date = new Date(dateString)
	if (Number.isNaN(date.getTime())) {
		return 'Data inválida'
	}

	return new Intl.DateTimeFormat('pt-BR').format(date)
}

export function isTodayOrFuture (dateString: string) {
	const today = new Date()
	today.setHours(0, 0, 0, 0)

	const date = new Date(dateString)
	date.setHours(0, 0, 0, 0)

	return date.getTime() >= today.getTime()
}

export function isTodayOrPast (dateString: string) {
	const today = new Date()
	today.setHours(0, 0, 0, 0)

	const date = new Date(dateString)
	date.setHours(0, 0, 0, 0)

	return date.getTime() <= today.getTime()
}

export function hasReachedTimeOfDay (hour: number, minute: number) {
	const now = new Date()
	const target = new Date(now)
	target.setHours(hour, minute, 0, 0)

	return now.getTime() >= target.getTime()
}
