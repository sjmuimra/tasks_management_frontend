import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from '../auth.store'
import type { User } from '@/types/auth.types'

beforeEach(() => {
    useAuthStore.setState({
        token: null,
        user: null,
        isAuthenticated: false,
    })
})

const mockUser: User = {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'user',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
}

describe('auth.store', () => {

    describe('initial state', () => {
        it('has null token by default', () => {
            expect(useAuthStore.getState().token).toBeNull()
        })

        it('has null user by default', () => {
            expect(useAuthStore.getState().user).toBeNull()
        })

        it('is not authenticated by default', () => {
            expect(useAuthStore.getState().isAuthenticated).toBe(false)
        })
    })

    describe('setAuth()', () => {
        it('sets the token', () => {
            useAuthStore.getState().setAuth('my-token-123', mockUser)
            expect(useAuthStore.getState().token).toBe('my-token-123')
        })

        it('sets the user', () => {
            useAuthStore.getState().setAuth('my-token-123', mockUser)
            expect(useAuthStore.getState().user).toEqual(mockUser)
        })

        it('sets isAuthenticated to true', () => {
            useAuthStore.getState().setAuth('my-token-123', mockUser)
            expect(useAuthStore.getState().isAuthenticated).toBe(true)
        })

        it('stores all user fields correctly', () => {
            useAuthStore.getState().setAuth('token', mockUser)
            const { user } = useAuthStore.getState()

            expect(user?.id).toBe(1)
            expect(user?.name).toBe('John Doe')
            expect(user?.email).toBe('john@example.com')
            expect(user?.role).toBe('user')
        })

        it('works correctly for admin users', () => {
            const adminUser: User = { ...mockUser, id: 2, role: 'admin' }
            useAuthStore.getState().setAuth('admin-token', adminUser)

            expect(useAuthStore.getState().user?.role).toBe('admin')
            expect(useAuthStore.getState().isAuthenticated).toBe(true)
        })
    })

    describe('logout()', () => {
        it('clears the token', () => {
            useAuthStore.getState().setAuth('my-token-123', mockUser)
            useAuthStore.getState().logout()

            expect(useAuthStore.getState().token).toBeNull()
        })

        it('clears the user', () => {
            useAuthStore.getState().setAuth('my-token-123', mockUser)
            useAuthStore.getState().logout()

            expect(useAuthStore.getState().user).toBeNull()
        })

        it('sets isAuthenticated to false', () => {
            useAuthStore.getState().setAuth('my-token-123', mockUser)
            useAuthStore.getState().logout()

            expect(useAuthStore.getState().isAuthenticated).toBe(false)
        })

        it('is safe to call when already logged out', () => {
            // Should not throw
            expect(() => useAuthStore.getState().logout()).not.toThrow()
            expect(useAuthStore.getState().isAuthenticated).toBe(false)
        })
    })

    describe('state transitions', () => {
        it('can login, then logout, then login again', () => {
            useAuthStore.getState().setAuth('token-1', mockUser)
            expect(useAuthStore.getState().isAuthenticated).toBe(true)

            useAuthStore.getState().logout()
            expect(useAuthStore.getState().isAuthenticated).toBe(false)

            const newUser: User = { ...mockUser, id: 2, email: 'new@example.com' }
            useAuthStore.getState().setAuth('token-2', newUser)
            expect(useAuthStore.getState().isAuthenticated).toBe(true)
            expect(useAuthStore.getState().user?.email).toBe('new@example.com')
        })

        it('replaces previous auth state when setAuth is called again', () => {
            useAuthStore.getState().setAuth('old-token', mockUser)

            const newUser: User = { ...mockUser, id: 5, name: 'Jane Doe' }
            useAuthStore.getState().setAuth('new-token', newUser)

            expect(useAuthStore.getState().token).toBe('new-token')
            expect(useAuthStore.getState().user?.name).toBe('Jane Doe')
        })
    })
})