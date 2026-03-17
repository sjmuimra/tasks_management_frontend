import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/renderWithProviders.tsx'
import PageHeader from '../PageHeader'

describe('PageHeader', () => {

    it('matches snapshot with title only', () => {
        const { container } = renderWithProviders(
            <PageHeader title="My Tasks"/>
        )
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot with title and subtitle', () => {
        const { container } = renderWithProviders(
            <PageHeader title="My Tasks" subtitle="5 tasks total" />
    )
        expect(container).toMatchSnapshot()
    })

    it('matches snapshot with title, subtitle, and action', () => {
        const { container } = renderWithProviders(
            <PageHeader
                title="My Tasks"
        subtitle="5 tasks total"
        action={<button>New Task</button>}
        />
    )
        expect(container).toMatchSnapshot()
    })

        it('renders the title', () => {
            renderWithProviders(<PageHeader title="Dashboard" />)
            expect(screen.getByText('Dashboard')).toBeInTheDocument()
        })

        it('renders subtitle when provided', () => {
            renderWithProviders(<PageHeader title="Tasks" subtitle="3 tasks" />)
            expect(screen.getByText('3 tasks')).toBeInTheDocument()
        })

        it('does not render subtitle when not provided', () => {
            renderWithProviders(<PageHeader title="Tasks" />)
            expect(screen.queryByText('3 tasks')).not.toBeInTheDocument()
        })

        it('renders action when provided', () => {
            renderWithProviders(
                <PageHeader title="Tasks" action={<button>New Task</button>} />
        )
            expect(screen.getByRole('button', { name: 'New Task' })).toBeInTheDocument()
        })

            it('does not render action area when not provided', () => {
                renderWithProviders(<PageHeader title="Tasks" />)
                expect(screen.queryByRole('button')).not.toBeInTheDocument()
            })
        })