import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/renderWithProviders.tsx'
import ProjectForm from '../ProjectForm'
import type { Project } from '@/types/project.types'

const makeProject = (overrides: Partial<Project> = {}): Project => ({
    id: 1,
    name: 'My Project',
    description: 'A project description',
    user_id: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

describe('ProjectForm', () => {

    it('matches snapshot in create mode', () => {
        const { container } = renderWithProviders(
            <ProjectForm onSubmit={vi.fn()} onCancel={vi.fn()} />
    )
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot in edit mode', () => {
        const { container } = renderWithProviders(
            <ProjectForm project={makeProject()} onSubmit={vi.fn()} onCancel={vi.fn()} />
    )
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot when loading', () => {
        const { container } = renderWithProviders(
            <ProjectForm onSubmit={vi.fn()} onCancel={vi.fn()} isLoading={true} />
    )
        expect(container).toMatchSnapshot()
    })

    it('renders "Create Project" button in create mode', () => {
        renderWithProviders(<ProjectForm onSubmit={vi.fn()} onCancel={vi.fn()} />)
        expect(screen.getByRole('button', { name: 'Create Project' })).toBeInTheDocument()
    })

    it('renders empty name field in create mode', () => {
        renderWithProviders(<ProjectForm onSubmit={vi.fn()} onCancel={vi.fn()} />)
        expect(screen.getByLabelText(/project name/i)).toHaveValue('')
    })

    it('renders "Update Project" button in edit mode', () => {
        renderWithProviders(
            <ProjectForm project={makeProject()} onSubmit={vi.fn()} onCancel={vi.fn()} />
    )
        expect(screen.getByRole('button', { name: 'Update Project' })).toBeInTheDocument()
    })

    it('pre-fills name field with project data', async () => {
        renderWithProviders(
            <ProjectForm project={makeProject()} onSubmit={vi.fn()} onCancel={vi.fn()} />
    )
        await waitFor(() => {
            expect(screen.getByLabelText(/project name/i)).toHaveValue('My Project')
        })
    })

    it('pre-fills description field with project data', async () => {
        renderWithProviders(
            <ProjectForm project={makeProject()} onSubmit={vi.fn()} onCancel={vi.fn()} />
    )
        await waitFor(() => {
            expect(screen.getByLabelText(/description/i)).toHaveValue('A project description')
        })
    })

    it('shows "Saving..." and disables buttons when loading', () => {
        renderWithProviders(
            <ProjectForm onSubmit={vi.fn()} onCancel={vi.fn()} isLoading={true} />
    )
        expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    })

    it('shows validation error when name is empty on submit', async () => {
        renderWithProviders(<ProjectForm onSubmit={vi.fn()} onCancel={vi.fn()} />)

        await userEvent.click(screen.getByRole('button', { name: 'Create Project' }))

        await waitFor(() => {
            expect(screen.getByText('Name is required')).toBeInTheDocument()
        })
    })

    it('does not call onSubmit when name is empty', async () => {
        const onSubmit = vi.fn()
        renderWithProviders(<ProjectForm onSubmit={onSubmit} onCancel={vi.fn()} />)

        await userEvent.click(screen.getByRole('button', { name: 'Create Project' }))

        await waitFor(() => {
            expect(onSubmit).not.toHaveBeenCalled()
        })
    })

    it('calls onSubmit with form data when valid', async () => {
        const onSubmit = vi.fn()
        renderWithProviders(<ProjectForm onSubmit={onSubmit} onCancel={vi.fn()} />)

        await userEvent.type(screen.getByLabelText(/project name/i), 'New Project')
        await userEvent.click(screen.getByRole('button', { name: 'Create Project' }))

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledTimes(1)
            expect(onSubmit.mock.calls[0][0]).toEqual(
                expect.objectContaining({ name: 'New Project' })
            )
        })
    })

    it('calls onCancel when cancel button is clicked', async () => {
        const onCancel = vi.fn()
        renderWithProviders(<ProjectForm onSubmit={vi.fn()} onCancel={onCancel} />)

        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
        expect(onCancel).toHaveBeenCalledTimes(1)
    })
})