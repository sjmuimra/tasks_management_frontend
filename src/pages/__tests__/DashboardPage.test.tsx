import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { renderWithProviders } from '@/test/renderWithProviders'
import DashboardPage from '../DashboardPage'
import { useAuthStore } from '@/store/auth.store'
import type { Task } from '@/types/task.types'
import type { Project } from '@/types/project.types'

vi.mock('@/api/tasks.api', () => ({
    getTasks: vi.fn(),
    getOverdueTasks: vi.fn(),
}))

vi.mock('@/api/projects.api', () => ({
    getProjects: vi.fn(),
}))

import { getTasks, getOverdueTasks } from '@/api/tasks.api'
import { getProjects } from '@/api/projects.api'

const mockUser = {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'user' as const,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
}

const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: 1,
    title: 'Sample task',
    description: 'A task description',
    status: 'todo',
    deadline: null,
    project_id: null,
    user_id: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

const makeProject = (overrides: Partial<Project> = {}): Project => ({
    id: 1,
    name: 'Sample project',
    description: null,
    user_id: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ token: 'token', user: mockUser, isAuthenticated: true })
    vi.mocked(getTasks).mockResolvedValue([])
    vi.mocked(getOverdueTasks).mockResolvedValue([])
    vi.mocked(getProjects).mockResolvedValue([])
})

describe('DashboardPage', () => {

    it('renders a greeting with the user first name', async () => {
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            expect(screen.getByText(/John/)).toBeInTheDocument()
        })
    })

    it('renders the subtitle', async () => {
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            expect(screen.getByText(/what's happening with your tasks/i)).toBeInTheDocument()
        })
    })

    it('renders all four stat card labels', async () => {
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            expect(screen.getByText('Total Tasks')).toBeInTheDocument()
            expect(screen.getByText('In Progress')).toBeInTheDocument()
            expect(screen.getByText('Projects')).toBeInTheDocument()
            expect(screen.getByText('Overdue')).toBeInTheDocument()
        })
    })

    it('shows 0 total tasks when no tasks exist', async () => {
        vi.mocked(getTasks).mockResolvedValue([])
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            // The stat card renders the count as h3
            const statValues = screen.getAllByRole('heading', { level: 3 })
            expect(statValues[0]).toHaveTextContent('0')
        })
    })

    it('shows correct total task count', async () => {
        vi.mocked(getTasks).mockResolvedValue([makeTask({ id: 1 }), makeTask({ id: 2 }), makeTask({ id: 3 })])
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            const statValues = screen.getAllByRole('heading', { level: 3 })
            expect(statValues[0]).toHaveTextContent('3')
        })
    })

    it('shows correct in-progress task count', async () => {
        vi.mocked(getTasks).mockResolvedValue([
            makeTask({ id: 1, status: 'in_progress' }),
            makeTask({ id: 2, status: 'in_progress' }),
            makeTask({ id: 3, status: 'todo' }),
        ])
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            const statValues = screen.getAllByRole('heading', { level: 3 })
            expect(statValues[1]).toHaveTextContent('2')
        })
    })

    it('shows correct project count', async () => {
        vi.mocked(getProjects).mockResolvedValue([makeProject({ id: 1 }), makeProject({ id: 2 })])
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            const statValues = screen.getAllByRole('heading', { level: 3 })
            expect(statValues[2]).toHaveTextContent('2')
        })
    })

    it('shows correct overdue task count', async () => {
        vi.mocked(getOverdueTasks).mockResolvedValue([makeTask({ id: 1 }), makeTask({ id: 2 })])
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            const statValues = screen.getAllByRole('heading', { level: 3 })
            expect(statValues[3]).toHaveTextContent('2')
        })
    })

    it('renders Recent Tasks heading', async () => {
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            expect(screen.getByText('Recent Tasks')).toBeInTheDocument()
        })
    })

    it('shows empty state message when no tasks exist', async () => {
        vi.mocked(getTasks).mockResolvedValue([])
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            expect(screen.getByText('No tasks yet. Create your first task!')).toBeInTheDocument()
        })
    })

    it('renders recent task cards when tasks exist', async () => {
        vi.mocked(getTasks).mockResolvedValue([
            makeTask({ id: 1, title: 'First task' }),
            makeTask({ id: 2, title: 'Second task' }),
        ])
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            expect(screen.getByText('First task')).toBeInTheDocument()
            expect(screen.getByText('Second task')).toBeInTheDocument()
        })
    })

    it('renders at most 5 recent tasks', async () => {
        const tasks = Array.from({ length: 8 }, (_, i) =>
            makeTask({ id: i + 1, title: `Task ${i + 1}` })
        )
        vi.mocked(getTasks).mockResolvedValue(tasks)
        renderWithProviders(<DashboardPage />)

        await waitFor(() => {
            expect(screen.getByText('Task 1')).toBeInTheDocument()
            expect(screen.getByText('Task 5')).toBeInTheDocument()
            expect(screen.queryByText('Task 6')).not.toBeInTheDocument()
        })
    })
})