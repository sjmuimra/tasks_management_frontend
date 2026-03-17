import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/renderWithProviders'
import TasksPage from '../TasksPage'
import type { Task } from '@/types/task.types'

vi.mock('@/api/tasks.api', () => ({
    getTasks: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
    getOverdueTasks: vi.fn(),
}))

import { getTasks, createTask, deleteTask } from '@/api/tasks.api'

const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: 1,
    title: 'Fix login bug',
    description: 'The login page crashes on mobile',
    status: 'todo',
    deadline: null,
    project_id: null,
    user_id: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getTasks).mockResolvedValue([])
})

describe('TasksPage', () => {

    it('renders the Tasks page heading', async () => {
        renderWithProviders(<TasksPage />)
        await waitFor(() => {
            expect(screen.getByText('Tasks')).toBeInTheDocument()
        })
    })

    it('renders the New Task button', async () => {
        renderWithProviders(<TasksPage />)
        await waitFor(() => {
            expect(screen.getByRole('button', { name: /new task/i })).toBeInTheDocument()
        })
    })

    it('shows empty state when no tasks exist', async () => {
        vi.mocked(getTasks).mockResolvedValue([])
        renderWithProviders(<TasksPage />)

        await waitFor(() => {
            expect(screen.getByText('No tasks yet')).toBeInTheDocument()
        })
    })

    it('shows create task button in empty state', async () => {
        vi.mocked(getTasks).mockResolvedValue([])
        renderWithProviders(<TasksPage />)

        await waitFor(() => {
            expect(screen.getAllByRole('button', { name: /new task|create task/i }).length).toBeGreaterThan(0)
        })
    })

    it('renders task cards when tasks exist', async () => {
        vi.mocked(getTasks).mockResolvedValue([
            makeTask({ id: 1, title: 'First task' }),
            makeTask({ id: 2, title: 'Second task' }),
        ])
        renderWithProviders(<TasksPage />)

        await waitFor(() => {
            expect(screen.getByText('First task')).toBeInTheDocument()
            expect(screen.getByText('Second task')).toBeInTheDocument()
        })
    })

    it('shows task count in subtitle', async () => {
        vi.mocked(getTasks).mockResolvedValue([makeTask({ id: 1 }), makeTask({ id: 2 })])
        renderWithProviders(<TasksPage />)

        await waitFor(() => {
            expect(screen.getByText('2 tasks')).toBeInTheDocument()
        })
    })

    it('shows singular "task" when only one task exists', async () => {
        vi.mocked(getTasks).mockResolvedValue([makeTask()])
        renderWithProviders(<TasksPage />)

        await waitFor(() => {
            expect(screen.getByText('1 task')).toBeInTheDocument()
        })
    })

    it('opens the create dialog when New Task is clicked', async () => {
        renderWithProviders(<TasksPage />)

        await waitFor(() => screen.getByRole('button', { name: /new task/i }))
        await userEvent.click(screen.getByRole('button', { name: /new task/i }))

        await waitFor(() => {
            expect(screen.getByRole('heading', { name: 'New Task' })).toBeInTheDocument()
            expect(screen.getByLabelText(/title/i)).toBeInTheDocument()
        })
    })

    it('opens edit dialog with "Edit Task" title when edit button is clicked', async () => {
        vi.mocked(getTasks).mockResolvedValue([makeTask()])
        renderWithProviders(<TasksPage />)

        await waitFor(() => screen.getByText('Fix login bug'))

        const editButtons = screen.getAllByRole('button')
        const editBtn = editButtons.find(b => b.querySelector('[data-testid="EditOutlinedIcon"]'))
        if (editBtn) await userEvent.click(editBtn)

        await waitFor(() => {
            expect(screen.getByRole('heading', { name: 'Edit Task' })).toBeInTheDocument()
        })
    })

    it('calls deleteTask when delete is confirmed', async () => {
        vi.mocked(getTasks).mockResolvedValue([makeTask({ id: 42 })])
        vi.mocked(deleteTask).mockResolvedValue(undefined)
        vi.spyOn(window, 'confirm').mockReturnValue(true)

        renderWithProviders(<TasksPage />)
        await waitFor(() => screen.getByText('Fix login bug'))

        const deleteButtons = screen.getAllByRole('button')
        const deleteBtn = deleteButtons.find(b => b.querySelector('[data-testid="DeleteOutlineIcon"]'))
        if (deleteBtn) await userEvent.click(deleteBtn)

        await waitFor(() => {
            expect(vi.mocked(deleteTask).mock.calls[0][0]).toBe(42)
        })
    })

    it('does not call deleteTask when delete is cancelled', async () => {
        vi.mocked(getTasks).mockResolvedValue([makeTask()])
        vi.spyOn(window, 'confirm').mockReturnValue(false)

        renderWithProviders(<TasksPage />)
        await waitFor(() => screen.getByText('Fix login bug'))

        const deleteButtons = screen.getAllByRole('button')
        const deleteBtn = deleteButtons.find(b => b.querySelector('[data-testid="DeleteOutlineIcon"]'))
        if (deleteBtn) await userEvent.click(deleteBtn)

        expect(deleteTask).not.toHaveBeenCalled()
    })

    it('calls createTask and closes dialog on successful submit', async () => {
        const newTask = makeTask({ id: 99, title: 'Brand new task' })
        vi.mocked(getTasks).mockResolvedValue([])
        vi.mocked(createTask).mockResolvedValue(newTask)

        renderWithProviders(<TasksPage />)
        await waitFor(() => screen.getByRole('button', { name: /new task/i }))
        await userEvent.click(screen.getByRole('button', { name: /new task/i }))

        await userEvent.type(screen.getByLabelText(/title/i), 'Brand new task')
        await userEvent.type(screen.getByLabelText(/description/i), 'Task description')
        await userEvent.click(screen.getByRole('button', { name: /create task/i }))

        await waitFor(() => {
            expect(createTask).toHaveBeenCalledTimes(1)
        })
    })
})