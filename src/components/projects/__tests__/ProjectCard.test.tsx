import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/renderWithProviders.tsx'
import ProjectCard from '../ProjectCard'
import type { Project } from '@/types/project.types'

const makeProject = (overrides: Partial<Project> = {}): Project => ({
    id: 1,
    name: 'Frontend App',
    description: 'The React frontend project',
    user_id: 1,
    tasks_count: 5,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

describe('ProjectCard', () => {

    it('matches snapshot with all props', () => {
        const { container } = renderWithProviders(
            <ProjectCard project={makeProject()} onEdit={vi.fn()} onDelete={vi.fn()} onClick={vi.fn()} />
    )
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot without action buttons', () => {
        const { container } = renderWithProviders(
            <ProjectCard project={makeProject()} />
    )
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot with no description', () => {
        const { container } = renderWithProviders(
            <ProjectCard project={makeProject({ description: null })} />
    )
        expect(container).toMatchSnapshot()
    })

    it('renders project name', () => {
        renderWithProviders(<ProjectCard project={makeProject()} />)
        expect(screen.getByText('Frontend App')).toBeInTheDocument()
    })

    it('renders description when provided', () => {
        renderWithProviders(<ProjectCard project={makeProject()} />)
        expect(screen.getByText('The React frontend project')).toBeInTheDocument()
    })

    it('does not render description when null', () => {
        renderWithProviders(<ProjectCard project={makeProject({ description: null })} />)
        expect(screen.queryByText('The React frontend project')).not.toBeInTheDocument()
    })

    it('renders task count', () => {
        renderWithProviders(<ProjectCard project={makeProject({ tasks_count: 5 })} />)
        expect(screen.getByText('5 tasks')).toBeInTheDocument()
    })

    it('renders singular "task" for count of 1', () => {
        renderWithProviders(<ProjectCard project={makeProject({ tasks_count: 1 })} />)
        expect(screen.getByText('1 task')).toBeInTheDocument()
    })

    it('does not render task count when tasks_count is undefined', () => {
        const project = makeProject()
        delete project.tasks_count
        renderWithProviders(<ProjectCard project={project} />)
        expect(screen.queryByText(/task/)).not.toBeInTheDocument()
    })

    it('shows edit and delete buttons when callbacks provided', () => {
        renderWithProviders(
            <ProjectCard project={makeProject()} onEdit={vi.fn()} onDelete={vi.fn()} />
    )
        expect(screen.getAllByRole('button')).toHaveLength(2)
    })

    it('does not show buttons when no callbacks provided', () => {
        renderWithProviders(<ProjectCard project={makeProject()} />)
        expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('calls onEdit with project when edit button clicked', async () => {
        const project = makeProject()
        const onEdit = vi.fn()
        renderWithProviders(<ProjectCard project={project} onEdit={onEdit} />)

        await userEvent.click(screen.getByRole('button'))
        expect(onEdit).toHaveBeenCalledWith(project)
        expect(onEdit).toHaveBeenCalledTimes(1)
    })

    it('calls onDelete with project when delete button clicked', async () => {
        const project = makeProject()
        const onDelete = vi.fn()
        renderWithProviders(<ProjectCard project={project} onDelete={onDelete} />)

        await userEvent.click(screen.getByRole('button'))
        expect(onDelete).toHaveBeenCalledWith(project)
    })

    it('calls onClick when card is clicked', async () => {
        const project = makeProject()
        const onClick = vi.fn()
        renderWithProviders(<ProjectCard project={project} onClick={onClick} />)

        await userEvent.click(screen.getByText('Frontend App'))
        expect(onClick).toHaveBeenCalledWith(project)
    })

    it('does not propagate click to card when action button is clicked', async () => {
        const onClick = vi.fn()
        const onEdit = vi.fn()
        renderWithProviders(
            <ProjectCard project={makeProject()} onClick={onClick} onEdit={onEdit} />
    )

        await userEvent.click(screen.getByRole('button'))
        expect(onEdit).toHaveBeenCalled()
        expect(onClick).not.toHaveBeenCalled()
    })
})