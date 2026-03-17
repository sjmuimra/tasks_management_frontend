/**
 * renderWithProviders
 *
 * Every component that uses MUI, React Router, or TanStack Query
 * needs to be wrapped in their providers to render correctly in tests.
 * This helper does that automatically so tests stay clean.
 *
 * Usage:
 *   renderWithProviders(<MyComponent />)
 *   renderWithProviders(<MyComponent />, { route: '/tasks' })
 */
import { ReactNode } from 'react'
import { render, RenderResult } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { theme } from '@/theme/theme'

interface Options {
    route?: string
}

export function renderWithProviders(
    ui: ReactNode,
    { route = '/' }: Options = {}
): RenderResult {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
        },
    })

    return render(
        <MemoryRouter initialEntries={[route]}>
        <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
            {ui}
            </ThemeProvider>
            </QueryClientProvider>
            </MemoryRouter>
    )
}