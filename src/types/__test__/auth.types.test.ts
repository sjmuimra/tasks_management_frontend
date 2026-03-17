import { describe, it, expectTypeOf } from 'vitest'
import {
    User,
    LoginCredentials,
    RegisterCredentials,
    AuthResponse
} from '../auth.types'

describe('User type', () => {
    it('should match User structure', () => {
        const user: User = {
            id: 1,
            name: 'John',
            email: 'john@example.com',
            role: 'admin',
            created_at: '2024-01-01',
            updated_at: '2024-01-01'
        }

        expectTypeOf(user.role).toEqualTypeOf<'admin' | 'user'>()
    })
})

describe('LoginCredentials', () => {
    it('should accept valid credentials', () => {
        const creds: LoginCredentials = {
            email: 'test@test.com',
            password: '123456'
        }

        expectTypeOf(creds.email).toBeString()
    })
})

describe('RegisterCredentials', () => {
    it('should match structure', () => {
        const creds: RegisterCredentials = {
            name: 'John',
            email: 'john@test.com',
            password: '123456',
            password_confirmation: '123456'
        }

        expectTypeOf(creds.password_confirmation).toBeString()
    })
})

describe('AuthResponse', () => {
    it('should contain token and user', () => {
        const response: AuthResponse = {
            token: 'abc123',
            user: {
                id: 1,
                name: 'John',
                email: 'john@test.com',
                role: 'user',
                created_at: '',
                updated_at: ''
            }
        }

        expectTypeOf(response.user).toEqualTypeOf<User>()
    })
})