import { describe, it, expect } from 'vitest'
import { formatDate, isOverdue, formatDeadlineInput } from '../date.utils'

describe('date.utils', () => {

    describe('formatDate()', () => {
        it('returns "—" for null input', () => {
            expect(formatDate(null)).toBe('—')
        })

        it('formats a date as "MMM D, YYYY"', () => {
            expect(formatDate('2024-03-15T00:00:00Z')).toBe('Mar 15, 2024')
        })

        it('formats January correctly', () => {
            expect(formatDate('2024-01-01T00:00:00Z')).toBe('Jan 1, 2024')
        })

        it('formats December correctly', () => {
            expect(formatDate('2024-12-31T00:00:00Z')).toBe('Dec 31, 2024')
        })

        it('formats a date string without time component', () => {
            expect(formatDate('2025-06-20')).toBe('Jun 20, 2025')
        })

        it('handles different years correctly', () => {
            expect(formatDate('2020-07-04T00:00:00Z')).toBe('Jul 4, 2020')
            expect(formatDate('2030-11-11T00:00:00Z')).toBe('Nov 11, 2030')
        })
    })

    describe('isOverdue()', () => {
        it('returns false for null input', () => {
            expect(isOverdue(null)).toBe(false)
        })

        it('returns true for a date in the past', () => {
            expect(isOverdue('2000-01-01T00:00:00Z')).toBe(true)
        })

        it('returns true for yesterday', () => {
            const yesterday = new Date()
            yesterday.setDate(yesterday.getDate() - 1)
            expect(isOverdue(yesterday.toISOString())).toBe(true)
        })

        it('returns false for a date in the future', () => {
            expect(isOverdue('2099-12-31T00:00:00Z')).toBe(false)
        })

        it('returns false for tomorrow', () => {
            const tomorrow = new Date()
            tomorrow.setDate(tomorrow.getDate() + 1)
            expect(isOverdue(tomorrow.toISOString())).toBe(false)
        })

        it('returns false for a date far in the future', () => {
            expect(isOverdue('2050-01-01T00:00:00Z')).toBe(false)
        })
    })

    describe('formatDeadlineInput()', () => {
        it('returns empty string for null input', () => {
            expect(formatDeadlineInput(null)).toBe('')
        })

        it('formats date as YYYY-MM-DDTHH:mm for datetime-local input', () => {
            // datetime-local inputs require exactly this format
            const result = formatDeadlineInput('2024-12-31T14:30:00Z')
            // The result must match the YYYY-MM-DDTHH:mm pattern
            expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
        })

        it('contains the correct date part', () => {
            const result = formatDeadlineInput('2024-06-15T10:00:00Z')
            expect(result.startsWith('2024-06-15')).toBe(true)
        })

        it('returns empty string for empty string input', () => {
            expect(formatDeadlineInput('')).toBe('')
        })

        it('output has exactly 16 characters (YYYY-MM-DDTHH:mm)', () => {
            const result = formatDeadlineInput('2024-03-20T09:00:00Z')
            expect(result).toHaveLength(16)
        })
    })
})