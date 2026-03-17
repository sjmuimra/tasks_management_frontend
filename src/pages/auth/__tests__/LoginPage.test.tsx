import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/renderWithProviders'
import LoginPage from '../LoginPage'
import { useAuthStore } from '@/store/auth.store'

vi.mock('@/api/auth.api', () => ({
    login: vi.fn(),
    logout: vi.fn(),
}))

import { login } from '@/api/auth.api'

const mockUser = {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'user' as const,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
}

beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ token: null, user: null, isAuthenticated: false })
})

describe('LoginPage', () => {

    it('renders the welcome heading', () => {
        renderWithProviders(<LoginPage />)
        expect(screen.getByText('Welcome back')).toBeInTheDocument()
    })

    it('renders email and password fields', () => {
        renderWithProviders(<LoginPage />)
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    })

    it('renders the sign in button', () => {
        renderWithProviders(<LoginPage />)
        expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
    })

    it('renders a link to the register page', () => {
        renderWithProviders(<LoginPage />)
        expect(screen.getByRole('link', { name: /create one/i })).toBeInTheDocument()
    })

    it('renders the TaskFlow brand on desktop panel', () => {
        renderWithProviders(<LoginPage />)
        expect(screen.getByText('TaskFlow')).toBeInTheDocument()
    })

    it('shows error when email is empty on submit', async () => {
        renderWithProviders(<LoginPage />)

        await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(screen.getByText('Invalid email')).toBeInTheDocument()
        })
    })

    it('shows error when password is empty on submit', async () => {
        renderWithProviders(<LoginPage />)

        await userEvent.type(screen.getByLabelText(/email/i), 'john@example.com')
        await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(screen.getByText('Password is required')).toBeInTheDocument()
        })
    })

    it('shows error when email format is invalid', async () => {
        renderWithProviders(<LoginPage />)

        await userEvent.type(screen.getByLabelText(/email/i), 'notanemail')
        await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(screen.getByText('Invalid email')).toBeInTheDocument()
        })
    })

    it('calls login API with correct credentials', async () => {
        vi.mocked(login).mockResolvedValue({ token: 'abc123', user: mockUser })
        renderWithProviders(<LoginPage />)

        await userEvent.type(screen.getByLabelText(/email/i), 'john@example.com')
        await userEvent.type(screen.getByLabelText(/password/i), 'password123')
        await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(login).toHaveBeenCalledWith({
                email: 'john@example.com',
                password: 'password123',
            })
        })
    })

    it('saves token and user to auth store on success', async () => {
        vi.mocked(login).mockResolvedValue({ token: 'abc123', user: mockUser })
        renderWithProviders(<LoginPage />)

        await userEvent.type(screen.getByLabelText(/email/i), 'john@example.com')
        await userEvent.type(screen.getByLabelText(/password/i), 'password123')
        await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(useAuthStore.getState().token).toBe('abc123')
            expect(useAuthStore.getState().isAuthenticated).toBe(true)
            expect(useAuthStore.getState().user?.email).toBe('john@example.com')
        })
    })

    it('shows error alert when login fails', async () => {
        vi.mocked(login).mockRejectedValue(new Error('Unauthorized'))
        renderWithProviders(<LoginPage />)

        await userEvent.type(screen.getByLabelText(/email/i), 'john@example.com')
        await userEvent.type(screen.getByLabelText(/password/i), 'wrongpassword')
        await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(screen.getByText('Invalid credentials. Please try again.')).toBeInTheDocument()
        })
    })

    it('does not save to auth store when login fails', async () => {
        vi.mocked(login).mockRejectedValue(new Error('Unauthorized'))
        renderWithProviders(<LoginPage />)

        await userEvent.type(screen.getByLabelText(/email/i), 'john@example.com')
        await userEvent.type(screen.getByLabelText(/password/i), 'wrongpassword')
        await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(useAuthStore.getState().isAuthenticated).toBe(false)
            expect(useAuthStore.getState().token).toBeNull()
        })
    })

    it('does not call login API when form is invalid', async () => {
        renderWithProviders(<LoginPage />)

        await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(login).not.toHaveBeenCalled()
        })
    })
})