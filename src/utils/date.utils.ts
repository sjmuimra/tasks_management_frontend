import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export const formatDate = (date: string | null): string => {
    if (!date) return '—'
    return dayjs(date).format('MMM D, YYYY')
}

export const isOverdue = (deadline: string | null): boolean => {
    if (!deadline) return false
    return dayjs(deadline).isBefore(dayjs())
}

export const formatDeadlineInput = (date: string | null): string => {
    if (!date) return ''
    return dayjs(date).format('YYYY-MM-DDTHH:mm')
}