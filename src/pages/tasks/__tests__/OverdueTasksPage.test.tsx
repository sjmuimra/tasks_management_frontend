import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { renderWithProviders } from '@/test/renderWithProviders.tsx'
import OverdueTasksPage from '../OverdueTasksPage'
import type { Task } from '@/types/task.types'

vi.mock('@/api/tasks.api', () => ({
    getOverdueTasks: vi.fn(),
    getTasks: vi.fn(),
}))

import { getOverdueTasks } from '@/api/tasks.api'

const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: 1,
    title: 'Overdue task',
    description: 'This task is late',
    status: 'todo',
    deadline: '2020-01-01T00:00:00Z',
    project_id: null,
    user_id: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

describe('OverdueTasksPage', () => {

    it('renders the page title', async () => {
        vi.mocked(getOverdueTasks).mockResolvedValue([])
        renderWithProviders(<OverdueTasksPage />)

        await waitFor(() => {
            expect(screen.getByText('Overdue Tasks')).toBeInTheDocument()
        })
    })

    it('renders the subtitle', async () => {
        vi.mocked(getOverdueTasks).mockResolvedValue([])
        renderWithProviders(<OverdueTasksPage />)

        await waitFor(() => {
            expect(screen.getByText('Tasks past their deadline that are not yet done')).toBeInTheDocument()
        })
    })

    it('shows empty state when there are no overdue tasks', async () => {
        vi.mocked(getOverdueTasks).mockResolvedValue([])
        renderWithProviders(<OverdueTasksPage />)

        await waitFor(() => {
            expect(screen.getByText('All caught up!')).toBeInTheDocument()
            expect(screen.getByText('You have no overdue tasks.')).toBeInTheDocument()
        })
    })

    it('renders overdue task cards when tasks exist', async () => {
        const tasks = [
            makeTask({ id: 1, title: 'Late task one' }),
            makeTask({ id: 2, title: 'Late task two' }),
        ]
        vi.mocked(getOverdueTasks).mockResolvedValue(tasks)
        renderWithProviders(<OverdueTasksPage />)

        await waitFor(() => {
            expect(screen.getByText('Late task one')).toBeInTheDocument()
            expect(screen.getByText('Late task two')).toBeInTheDocument()
        })
    })

    it('does not show empty state when tasks exist', async () => {
        vi.mocked(getOverdueTasks).mockResolvedValue([makeTask()])
        renderWithProviders(<OverdueTasksPage />)

        await waitFor(() => {
            expect(screen.queryByText('All caught up!')).not.toBeInTheDocument()
        })
    })
})