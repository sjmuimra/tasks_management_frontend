import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/renderWithProviders.tsx'
import TaskStatusChip from '../TaskStatusChip'

describe('TaskStatusChip', () => {

    it('matches snapshot for todo status', () => {
        const { container } = renderWithProviders(<TaskStatusChip status="todo" />)
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot for in_progress status', () => {
        const { container } = renderWithProviders(<TaskStatusChip status="in_progress" />)
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot for done status', () => {
        const { container } = renderWithProviders(<TaskStatusChip status="done" />)
        expect(container).toMatchSnapshot()
    })

    it('renders "To Do" for todo status', () => {
        renderWithProviders(<TaskStatusChip status="todo" />)
        expect(screen.getByText('To Do')).toBeInTheDocument()
    })

    it('renders "In Progress" for in_progress status', () => {
        renderWithProviders(<TaskStatusChip status="in_progress" />)
        expect(screen.getByText('In Progress')).toBeInTheDocument()
    })

    it('renders "Done" for done status', () => {
        renderWithProviders(<TaskStatusChip status="done" />)
        expect(screen.getByText('Done')).toBeInTheDocument()
    })
})