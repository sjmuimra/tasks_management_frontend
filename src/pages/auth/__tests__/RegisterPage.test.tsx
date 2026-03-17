import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/renderWithProviders'
import RegisterPage from '../RegisterPage'
import { useAuthStore } from '@/store/auth.store'

vi.mock('@/api/auth.api', () => ({
    register: vi.fn(),
    logout: vi.fn(),
}))

import { register } from '@/api/auth.api'

const mockUser = {
    id: 1,
    name: 'Jane Doe',
    email: 'jane@example.com',
    role: 'user' as const,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
}

beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ token: null, user: null, isAuthenticated: false })
})

describe('RegisterPage', () => {

    it('renders the create account heading', () => {
        renderWithProviders(<RegisterPage />)
        expect(screen.getByText('Create an account')).toBeInTheDocument()
    })

    it('renders all form fields', () => {
        renderWithProviders(<RegisterPage />)
        expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/^email/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument()
    })

    it('renders the create account button', () => {
        renderWithProviders(<RegisterPage />)
        expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
    })

    it('renders a link to login page', () => {
        renderWithProviders(<RegisterPage />)
        expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument()
    })

    it('shows error when name is empty', async () => {
        renderWithProviders(<RegisterPage />)

        await userEvent.click(screen.getByRole('button', { name: /create account/i }))

        await waitFor(() => {
            expect(screen.getByText('Name is required')).toBeInTheDocument()
        })
    })

    it('shows error when email is invalid', async () => {
        renderWithProviders(<RegisterPage />)

        await userEvent.type(screen.getByLabelText(/full name/i), 'Jane Doe')
        await userEvent.type(screen.getByLabelText(/^email/i), 'notanemail')
        await userEvent.click(screen.getByRole('button', { name: /create account/i }))

        await waitFor(() => {
            expect(screen.getByText('Invalid email')).toBeInTheDocument()
        })
    })

    it('shows error when password is too short', async () => {
        renderWithProviders(<RegisterPage />)

        await userEvent.type(screen.getByLabelText(/full name/i), 'Jane Doe')
        await userEvent.type(screen.getByLabelText(/^email/i), 'jane@example.com')
        await userEvent.type(screen.getByLabelText(/^password$/i), 'short')
        await userEvent.click(screen.getByRole('button', { name: /create account/i }))

        await waitFor(() => {
            expect(screen.getByText('Min 8 characters')).toBeInTheDocument()
        })
    })

    it('shows error when passwords do not match', async () => {
        renderWithProviders(<RegisterPage />)

        await userEvent.type(screen.getByLabelText(/full name/i), 'Jane Doe')
        await userEvent.type(screen.getByLabelText(/^email/i), 'jane@example.com')
        await userEvent.type(screen.getByLabelText(/^password$/i), 'password123')
        await userEvent.type(screen.getByLabelText(/confirm password/i), 'different123')
        await userEvent.click(screen.getByRole('button', { name: /create account/i }))

        await waitFor(() => {
            expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
        })
    })

    it('calls register API with correct data', async () => {
        vi.mocked(register).mockResolvedValue({ token: 'new-token', user: mockUser })
        renderWithProviders(<RegisterPage />)

        await userEvent.type(screen.getByLabelText(/full name/i), 'Jane Doe')
        await userEvent.type(screen.getByLabelText(/^email/i), 'jane@example.com')
        await userEvent.type(screen.getByLabelText(/^password$/i), 'password123')
        await userEvent.type(screen.getByLabelText(/confirm password/i), 'password123')
        await userEvent.click(screen.getByRole('button', { name: /create account/i }))

        await waitFor(() => {
            expect(register).toHaveBeenCalledWith({
                name: 'Jane Doe',
                email: 'jane@example.com',
                password: 'password123',
                password_confirmation: 'password123',
            })
        })
    })

    it('saves token and user to auth store on success', async () => {
        vi.mocked(register).mockResolvedValue({ token: 'new-token', user: mockUser })
        renderWithProviders(<RegisterPage />)

        await userEvent.type(screen.getByLabelText(/full name/i), 'Jane Doe')
        await userEvent.type(screen.getByLabelText(/^email/i), 'jane@example.com')
        await userEvent.type(screen.getByLabelText(/^password$/i), 'password123')
        await userEvent.type(screen.getByLabelText(/confirm password/i), 'password123')
        await userEvent.click(screen.getByRole('button', { name: /create account/i }))

        await waitFor(() => {
            expect(useAuthStore.getState().token).toBe('new-token')
            expect(useAuthStore.getState().isAuthenticated).toBe(true)
        })
    })

    it('shows error alert when registration fails', async () => {
        vi.mocked(register).mockRejectedValue(new Error('Email taken'))
        renderWithProviders(<RegisterPage />)

        await userEvent.type(screen.getByLabelText(/full name/i), 'Jane Doe')
        await userEvent.type(screen.getByLabelText(/^email/i), 'jane@example.com')
        await userEvent.type(screen.getByLabelText(/^password$/i), 'password123')
        await userEvent.type(screen.getByLabelText(/confirm password/i), 'password123')
        await userEvent.click(screen.getByRole('button', { name: /create account/i }))

        await waitFor(() => {
            expect(screen.getByText('Registration failed. Please try again.')).toBeInTheDocument()
        })
    })

    it('does not call register API when form is invalid', async () => {
        renderWithProviders(<RegisterPage />)

        await userEvent.click(screen.getByRole('button', { name: /create account/i }))

        await waitFor(() => {
            expect(register).not.toHaveBeenCalled()
        })
    })
})