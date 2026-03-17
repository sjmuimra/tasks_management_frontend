import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/renderWithProviders.tsx'
import TaskForm from '../TaskForm'
import type { Task } from '@/types/task.types'

const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: 1,
    title: 'Fix bug',
    description: 'Fix the login bug',
    status: 'in_progress',
    deadline: null,
    project_id: null,
    user_id: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

describe('TaskForm', () => {

    it('matches snapshot for create mode (no task prop)', () => {
        const { container } = renderWithProviders(
            <TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />
    )
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot for edit mode (with task prop)', () => {
        const { container } = renderWithProviders(
            <TaskForm task={makeTask()} onSubmit={vi.fn()} onCancel={vi.fn()} />
    )
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot when loading', () => {
        const { container } = renderWithProviders(
            <TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} isLoading={true} />
    )
        expect(container).toMatchSnapshot()
    })

    it('renders "Create Task" button in create mode', () => {
        renderWithProviders(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />)
        expect(screen.getByRole('button', { name: 'Create Task' })).toBeInTheDocument()
    })

    it('renders empty fields in create mode', () => {
        renderWithProviders(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />)
        expect(screen.getByLabelText(/title/i)).toHaveValue('')
        expect(screen.getByLabelText(/description/i)).toHaveValue('')
    })

    it('renders "Update Task" button in edit mode', () => {
        renderWithProviders(<TaskForm task={makeTask()} onSubmit={vi.fn()} onCancel={vi.fn()} />)
        expect(screen.getByRole('button', { name: 'Update Task' })).toBeInTheDocument()
    })

    it('pre-fills fields with task data in edit mode', async () => {
        renderWithProviders(<TaskForm task={makeTask()} onSubmit={vi.fn()} onCancel={vi.fn()} />)

        await waitFor(() => {
            expect(screen.getByLabelText(/title/i)).toHaveValue('Fix bug')
            expect(screen.getByLabelText(/description/i)).toHaveValue('Fix the login bug')
        })
    })

    it('shows "Saving..." and disables buttons when loading', () => {
        renderWithProviders(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} isLoading={true} />)
        expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    })

    it('shows validation error when title is empty on submit', async () => {
        renderWithProviders(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />)

        await userEvent.click(screen.getByRole('button', { name: 'Create Task' }))

        await waitFor(() => {
            expect(screen.getByText('Title is required')).toBeInTheDocument()
        })
    })

    it('shows validation error when description is empty on submit', async () => {
        renderWithProviders(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />)

        await userEvent.type(screen.getByLabelText(/title/i), 'Some title')
        await userEvent.click(screen.getByRole('button', { name: 'Create Task' }))

        await waitFor(() => {
            expect(screen.getByText('Description is required')).toBeInTheDocument()
        })
    })

    it('calls onSubmit with form data when valid', async () => {
        const onSubmit = vi.fn()
        renderWithProviders(<TaskForm onSubmit={onSubmit} onCancel={vi.fn()} />)

        await userEvent.type(screen.getByLabelText(/title/i), 'New task title')
        await userEvent.type(screen.getByLabelText(/description/i), 'New task description')
        await userEvent.click(screen.getByRole('button', { name: 'Create Task' }))

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledTimes(1)
            expect(onSubmit.mock.calls[0][0]).toEqual(
                expect.objectContaining({
                    title: 'New task title',
                    description: 'New task description',
                    status: 'todo',
                })
            )
        })
    })

    it('does not call onSubmit when form is invalid', async () => {
        const onSubmit = vi.fn()
        renderWithProviders(<TaskForm onSubmit={onSubmit} onCancel={vi.fn()} />)

        await userEvent.click(screen.getByRole('button', { name: 'Create Task' }))

        await waitFor(() => {
            expect(onSubmit).not.toHaveBeenCalled()
        })
    })

    it('calls onCancel when cancel button is clicked', async () => {
        const onCancel = vi.fn()
        renderWithProviders(<TaskForm onSubmit={vi.fn()} onCancel={onCancel} />)

        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
        expect(onCancel).toHaveBeenCalledTimes(1)
    })
})