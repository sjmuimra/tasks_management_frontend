import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/renderWithProviders'
import ProjectsPage from '../ProjectsPage'
import type { Project } from '@/types/project.types'

vi.mock('@/api/projects.api', () => ({
    getProjects: vi.fn(),
    createProject: vi.fn(),
    updateProject: vi.fn(),
    deleteProject: vi.fn(),
}))

import { getProjects, createProject, deleteProject } from '@/api/projects.api'

const makeProject = (overrides: Partial<Project> = {}): Project => ({
    id: 1,
    name: 'Frontend App',
    description: 'The React project',
    user_id: 1,
    tasks_count: 3,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getProjects).mockResolvedValue([])
})

describe('ProjectsPage', () => {

    it('renders the Projects heading', async () => {
        renderWithProviders(<ProjectsPage />)
        await waitFor(() => {
            expect(screen.getByText('Projects')).toBeInTheDocument()
        })
    })

    it('renders the New Project button', async () => {
        renderWithProviders(<ProjectsPage />)
        await waitFor(() => {
            expect(screen.getByRole('button', { name: /new project/i })).toBeInTheDocument()
        })
    })

    it('shows empty state when no projects exist', async () => {
        vi.mocked(getProjects).mockResolvedValue([])
        renderWithProviders(<ProjectsPage />)

        await waitFor(() => {
            expect(screen.getByText('No projects yet')).toBeInTheDocument()
        })
    })

    it('renders project cards when projects exist', async () => {
        vi.mocked(getProjects).mockResolvedValue([
            makeProject({ id: 1, name: 'Frontend App' }),
            makeProject({ id: 2, name: 'Backend API' }),
        ])
        renderWithProviders(<ProjectsPage />)

        await waitFor(() => {
            expect(screen.getByText('Frontend App')).toBeInTheDocument()
            expect(screen.getByText('Backend API')).toBeInTheDocument()
        })
    })

    it('shows project count in subtitle', async () => {
        vi.mocked(getProjects).mockResolvedValue([makeProject({ id: 1 }), makeProject({ id: 2 })])
        renderWithProviders(<ProjectsPage />)

        await waitFor(() => {
            expect(screen.getByText('2 projects')).toBeInTheDocument()
        })
    })

    it('shows singular "project" when only one project exists', async () => {
        vi.mocked(getProjects).mockResolvedValue([makeProject()])
        renderWithProviders(<ProjectsPage />)

        await waitFor(() => {
            expect(screen.getByText('1 project')).toBeInTheDocument()
        })
    })

    it('opens create dialog when New Project is clicked', async () => {
        renderWithProviders(<ProjectsPage />)

        await waitFor(() => screen.getByRole('button', { name: /new project/i }))
        await userEvent.click(screen.getByRole('button', { name: /new project/i }))

        await waitFor(() => {
            expect(screen.getByRole('heading', { name: 'New Project' })).toBeInTheDocument()
            expect(screen.getByLabelText(/project name/i)).toBeInTheDocument()
        })
    })

    it('closes dialog when cancel is clicked', async () => {
        renderWithProviders(<ProjectsPage />)

        await waitFor(() => screen.getByRole('button', { name: /new project/i }))
        await userEvent.click(screen.getByRole('button', { name: /new project/i }))
        await waitFor(() => screen.getByRole('button', { name: /cancel/i }))
        await userEvent.click(screen.getByRole('button', { name: /cancel/i }))

        await waitFor(() => {
            expect(screen.queryByLabelText(/project name/i)).not.toBeInTheDocument()
        })
    })

    it('calls deleteProject when delete is confirmed', async () => {
        vi.mocked(getProjects).mockResolvedValue([makeProject({ id: 7 })])
        vi.mocked(deleteProject).mockResolvedValue(undefined)
        vi.spyOn(window, 'confirm').mockReturnValue(true)

        renderWithProviders(<ProjectsPage />)
        await waitFor(() => screen.getByText('Frontend App'))

        const deleteButtons = screen.getAllByRole('button')
        const deleteBtn = deleteButtons.find(b => b.querySelector('[data-testid="DeleteOutlineIcon"]'))
        if (deleteBtn) await userEvent.click(deleteBtn)

        await waitFor(() => {
            expect(vi.mocked(deleteProject).mock.calls[0][0]).toBe(7)
        })
    })

    it('does not call deleteProject when delete is cancelled', async () => {
        vi.mocked(getProjects).mockResolvedValue([makeProject()])
        vi.spyOn(window, 'confirm').mockReturnValue(false)

        renderWithProviders(<ProjectsPage />)
        await waitFor(() => screen.getByText('Frontend App'))

        const deleteButtons = screen.getAllByRole('button')
        const deleteBtn = deleteButtons.find(b => b.querySelector('[data-testid="DeleteOutlineIcon"]'))
        if (deleteBtn) await userEvent.click(deleteBtn)

        expect(deleteProject).not.toHaveBeenCalled()
    })

    it('calls createProject on valid form submit', async () => {
        vi.mocked(getProjects).mockResolvedValue([])
        vi.mocked(createProject).mockResolvedValue(makeProject({ id: 10, name: 'New Project' }))

        renderWithProviders(<ProjectsPage />)
        await waitFor(() => screen.getByRole('button', { name: /new project/i }))
        await userEvent.click(screen.getByRole('button', { name: /new project/i }))

        await userEvent.type(screen.getByLabelText(/project name/i), 'New Project')
        await userEvent.click(screen.getByRole('button', { name: /create project/i }))

        await waitFor(() => {
            expect(createProject).toHaveBeenCalledTimes(1)
        })
    })

    it('shows error message when createProject fails', async () => {
        vi.mocked(getProjects).mockResolvedValue([])
        vi.mocked(createProject).mockRejectedValue(new Error('Server error'))

        renderWithProviders(<ProjectsPage />)
        await waitFor(() => screen.getByRole('button', { name: /new project/i }))
        await userEvent.click(screen.getByRole('button', { name: /new project/i }))

        await userEvent.type(screen.getByLabelText(/project name/i), 'New Project')
        await userEvent.click(screen.getByRole('button', { name: /create project/i }))

        await waitFor(() => {
            expect(screen.getByText('Failed to create project.')).toBeInTheDocument()
        })
    })
})