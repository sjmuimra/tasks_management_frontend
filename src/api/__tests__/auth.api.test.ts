import { describe, it, expect, afterEach, vi } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import api from '../axios.instance'
import { login, register, logout, getMe } from '../auth.api'
import type { AuthResponse, User } from '@/types/auth.types'

vi.mock('@/store/auth.store', () => ({
    useAuthStore: {
        getState: () => ({ token: null, logout: vi.fn() }),
    },
}))

const mock = new MockAdapter(api)

describe('auth.api', () => {
    afterEach(() => {
        mock.reset()
    })

    describe('login()', () => {
        const credentials = { email: 'john@example.com', password: 'password123' }

        const mockResponse: AuthResponse = {
            token: 'fake-token-123',
            user: {
                id: 1,
                name: 'John Doe',
                email: 'john@example.com',
                role: 'user',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
            },
        }

        it('sends POST to /auth/login with credentials', async () => {
            mock.onPost('/auth/login', credentials).reply(200, mockResponse)

           await login(credentials)

            expect(mock.history.post).toHaveLength(1)
            expect(mock.history.post[0].url).toBe('/auth/login')
            expect(JSON.parse(mock.history.post[0].data)).toEqual(credentials)
        })

        it('returns token and user from response', async () => {
            mock.onPost('/auth/login').reply(200, mockResponse)

            const result = await login(credentials)

            expect(result.token).toBe('fake-token-123')
            expect(result.user.email).toBe('john@example.com')
            expect(result.user.role).toBe('user')
        })

        it('throws when credentials are invalid (401)', async () => {
            mock.onPost('/auth/login').reply(401, { message: 'Unauthorized' })

            await expect(login(credentials)).rejects.toThrow()
        })
    })

    describe('register()', () => {
        const credentials = {
            name: 'Jane Doe',
            email: 'jane@example.com',
            password: 'password123',
            password_confirmation: 'password123',
        }

        const mockResponse: AuthResponse = {
            token: 'new-user-token',
            user: {
                id: 2,
                name: 'Jane Doe',
                email: 'jane@example.com',
                role: 'user',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
            },
        }

        it('sends POST to /auth/register with credentials', async () => {
            mock.onPost('/auth/register').reply(201, mockResponse)

            await register(credentials)

            expect(mock.history.post).toHaveLength(1)
            expect(mock.history.post[0].url).toBe('/auth/register')
            expect(JSON.parse(mock.history.post[0].data)).toEqual(credentials)
        })

        it('returns token and user on successful registration', async () => {
            mock.onPost('/auth/register').reply(201, mockResponse)

            const result = await register(credentials)

            expect(result.token).toBe('new-user-token')
            expect(result.user.name).toBe('Jane Doe')
        })

        it('throws on validation error (422)', async () => {
            mock.onPost('/auth/register').reply(422, {
                message: 'The email has already been taken.',
                errors: { email: ['The email has already been taken.'] },
            })

            await expect(register(credentials)).rejects.toThrow()
        })
    })

    describe('logout()', () => {
        it('sends POST to /auth/logout', async () => {
            mock.onPost('/auth/logout').reply(200)

            await logout()

            expect(mock.history.post).toHaveLength(1)
            expect(mock.history.post[0].url).toBe('/auth/logout')
        })

        it('returns void on success', async () => {
            mock.onPost('/auth/logout').reply(200)

            const result = await logout()

            expect(result).toBeUndefined()
        })
    })

    describe('getMe()', () => {
        const mockUser: User = {
            id: 1,
            name: 'John Doe',
            email: 'john@example.com',
            role: 'admin',
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z',
        }

        it('sends GET to /auth/me', async () => {
            mock.onGet('/auth/me').reply(200, { user: mockUser })

            await getMe()

            expect(mock.history.get).toHaveLength(1)
            expect(mock.history.get[0].url).toBe('/auth/me')
        })

        it('returns the user object from response', async () => {
            mock.onGet('/auth/me').reply(200, { user: mockUser })

            const result = await getMe()

            expect(result.id).toBe(1)
            expect(result.name).toBe('John Doe')
            expect(result.role).toBe('admin')
        })

        it('throws on unauthenticated request (401)', async () => {
            mock.onGet('/auth/me').reply(401)

            await expect(getMe()).rejects.toThrow()
        })
    })
})