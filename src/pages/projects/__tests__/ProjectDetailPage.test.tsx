import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { renderWithProviders } from '@/test/renderWithProviders.tsx'
import ProjectDetailPage from '../ProjectDetailPage'
import type { Project } from '@/types/project.types'
import type { Task } from '@/types/task.types'

vi.mock('@/api/projects.api', () => ({
    getProject: vi.fn(),
}))

vi.mock('@/api/tasks.api', () => ({
    getTasksByProject: vi.fn(),
    getTasks: vi.fn(),
    getOverdueTasks: vi.fn(),
})  )

import { getProject } from '@/api/projects.api'
import { getTasksByProject } from '@/api/tasks.api'

const makeProject = (overrides: Partial<Project> = {}): Project => ({
    id: 1,
    name: 'Frontend App',
    description: 'The React project',
    user_id: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: 1,
    title: 'Task in project',
    description: 'Description here',
    status: 'todo',
    deadline: null,
    project_id: 1,
    user_id: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

describe('ProjectDetailPage', () => {

    it('renders project name after loading', async () => {
        vi.mocked(getProject).mockResolvedValue(makeProject())
        vi.mocked(getTasksByProject).mockResolvedValue([])

        renderWithProviders(<ProjectDetailPage />, { route: '/projects/1' })

        await waitFor(() => {
            expect(screen.getByText('Frontend App')).toBeInTheDocument()
        })
    })

    it('renders project description after loading', async () => {
        vi.mocked(getProject).mockResolvedValue(makeProject())
        vi.mocked(getTasksByProject).mockResolvedValue([])

        renderWithProviders(<ProjectDetailPage />, { route: '/projects/1' })

        await waitFor(() => {
            expect(screen.getByText('The React project')).toBeInTheDocument()
        })
    })

    it('renders Tasks section heading', async () => {
        vi.mocked(getProject).mockResolvedValue(makeProject())
        vi.mocked(getTasksByProject).mockResolvedValue([])

        renderWithProviders(<ProjectDetailPage />, { route: '/projects/1' })

        await waitFor(() => {
            expect(screen.getByText('Tasks')).toBeInTheDocument()
        })
    })

    it('shows empty state when project has no tasks', async () => {
        vi.mocked(getProject).mockResolvedValue(makeProject())
        vi.mocked(getTasksByProject).mockResolvedValue([])

        renderWithProviders(<ProjectDetailPage />, { route: '/projects/1' })

        await waitFor(() => {
            expect(screen.getByText('No tasks in this project yet.')).toBeInTheDocument()
        })
    })

    it('renders task cards when project has tasks', async () => {
        vi.mocked(getProject).mockResolvedValue(makeProject())
        vi.mocked(getTasksByProject).mockResolvedValue([
            makeTask({ id: 1, title: 'First task' }),
            makeTask({ id: 2, title: 'Second task' }),
        ])

        renderWithProviders(<ProjectDetailPage />, { route: '/projects/1' })

        await waitFor(() => {
            expect(screen.getByText('First task')).toBeInTheDocument()
            expect(screen.getByText('Second task')).toBeInTheDocument()
        })
    })

    it('renders back button', async () => {
        vi.mocked(getProject).mockResolvedValue(makeProject())
        vi.mocked(getTasksByProject).mockResolvedValue([])

        renderWithProviders(<ProjectDetailPage />, { route: '/projects/1' })

        await waitFor(() => {
            expect(screen.getByRole('button', { name: /back to projects/i })).toBeInTheDocument()
        })
    })
})