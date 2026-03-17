import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/renderWithProviders.tsx'
import TaskCard from '../TaskCard'
import type { Task } from '@/types/task.types'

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

describe('TaskCard', () => {

    it('matches snapshot for a basic todo task', () => {
        const { container } = renderWithProviders(<TaskCard task={makeTask()} />)
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot for a done task', () => {
        const { container } = renderWithProviders(
            <TaskCard task={makeTask({ status: 'done' })} />
    )
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot for an overdue task', () => {
        const { container } = renderWithProviders(
            <TaskCard task={makeTask({ deadline: '2020-01-01T00:00:00Z', status: 'todo' })} />
    )
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot with edit and delete buttons', () => {
        const { container } = renderWithProviders(
            <TaskCard task={makeTask()} onEdit={vi.fn()} onDelete={vi.fn()} />
    )
        expect(container).toMatchSnapshot()
    })

    it('renders task title', () => {
        renderWithProviders(<TaskCard task={makeTask()} />)
        expect(screen.getByText('Fix login bug')).toBeInTheDocument()
    })

    it('renders task description', () => {
        renderWithProviders(<TaskCard task={makeTask()} />)
        expect(screen.getByText('The login page crashes on mobile')).toBeInTheDocument()
    })

    it('renders the status chip', () => {
        renderWithProviders(<TaskCard task={makeTask({ status: 'in_progress' })} />)
        expect(screen.getByText('In Progress')).toBeInTheDocument()
    })

    it('renders formatted deadline when provided', () => {
        renderWithProviders(
            <TaskCard task={makeTask({ deadline: '2024-12-31T00:00:00Z' })} />
    )
        expect(screen.getByText('Dec 31, 2024')).toBeInTheDocument()
    })

    it('does not render deadline when not provided', () => {
        renderWithProviders(<TaskCard task={makeTask({ deadline: null })} />)
        expect(screen.queryByText(/Dec/)).not.toBeInTheDocument()
    })

    it('shows edit button when onEdit is provided', () => {
        renderWithProviders(<TaskCard task={makeTask()} onEdit={vi.fn()} />)
        expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('does not show action buttons when no callbacks provided', () => {
        renderWithProviders(<TaskCard task={makeTask()} />)
        expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('calls onEdit with the task when edit button is clicked', async () => {
        const task = makeTask()
        const onEdit = vi.fn()
        renderWithProviders(<TaskCard task={task} onEdit={onEdit} />)

        await userEvent.click(screen.getByRole('button'))
        expect(onEdit).toHaveBeenCalledWith(task)
        expect(onEdit).toHaveBeenCalledTimes(1)
    })

    it('calls onDelete with the task when delete button is clicked', async () => {
        const task = makeTask()
        const onDelete = vi.fn()
        renderWithProviders(<TaskCard task={task} onDelete={onDelete} />)

        await userEvent.click(screen.getByRole('button'))
        expect(onDelete).toHaveBeenCalledWith(task)
        expect(onDelete).toHaveBeenCalledTimes(1)
    })

    it('calls correct callback when both edit and delete are present', async () => {
        const task = makeTask()
        const onEdit = vi.fn()
        const onDelete = vi.fn()
        renderWithProviders(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />)

        const buttons = screen.getAllByRole('button')
        expect(buttons).toHaveLength(2)

        await userEvent.click(buttons[0])
        expect(onEdit).toHaveBeenCalledWith(task)
        expect(onDelete).not.toHaveBeenCalled()
    })
})