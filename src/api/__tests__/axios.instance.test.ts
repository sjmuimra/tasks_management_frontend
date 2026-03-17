import { describe, it, expect, afterEach, vi } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import api from '../axios.instance'

vi.mock('@/store/auth.store', () => ({
    useAuthStore: {
        getState: vi.fn(() => ({ token: 'test-token-abc', logout: vi.fn() })),
    },
}))

const mock = new MockAdapter(api)

describe('axios.instance', () => {
    afterEach(() => mock.reset())

    describe('request interceptor', () => {
        it('attaches Authorization header when token exists', async () => {
            mock.onGet('/test').reply(200, {})

            await api.get('/test')

            const requestHeaders = mock.history.get[0].headers
            expect(requestHeaders?.Authorization).toBe('Bearer test-token-abc')
        })

        it('sets Content-Type to application/json', async () => {
            mock.onGet('/test').reply(200, {})

            await api.get('/test')

            expect(mock.history.get[0].headers?.['Content-Type']).toBe('application/json')
        })

        it('sets Accept to application/json', async () => {
            mock.onGet('/test').reply(200, {})

            await api.get('/test')

            expect(mock.history.get[0].headers?.['Accept']).toBe('application/json')
        })
    })

    describe('response interceptor', () => {
        it('returns response data on success', async () => {
            mock.onGet('/test').reply(200, { message: 'ok' })

            const response = await api.get('/test')

            expect(response.data).toEqual({ message: 'ok' })
        })

        it('rejects the promise on error responses', async () => {
            mock.onGet('/test').reply(500, { message: 'Server Error' })

            await expect(api.get('/test')).rejects.toThrow()
        })
    })
})