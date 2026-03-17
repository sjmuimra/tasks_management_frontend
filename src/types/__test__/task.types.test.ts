import { describe, it, expectTypeOf } from 'vitest'
import {
    Task,
    StoreTaskPayload,
    UpdateTaskPayload,
    TaskStatus
} from '../task.types.ts'

describe('TaskStatus', () => {
    it('should only allow valid values', () => {
        const status: TaskStatus = 'todo'

        expectTypeOf(status).toEqualTypeOf<'todo'>()
    })
})

describe('Task type', () => {
    it('should match structure', () => {
        const task: Task = {
            id: 1,
            title: 'Task 1',
            description: 'Test task',
            status: 'done',
            deadline: null,
            project_id: null,
            user_id: 1,
            created_at: '',
            updated_at: ''
        }

        expectTypeOf(task.project_id).toEqualTypeOf<number | null>()
    })
})

describe('StoreTaskPayload', () => {
    it('should allow optional fields', () => {
        const payload: StoreTaskPayload = {
            title: 'Task',
            description: 'Desc',
            status: 'todo'
        }

        expectTypeOf(payload.deadline).toEqualTypeOf<string | null | undefined>()
        expectTypeOf(payload.project_id).toEqualTypeOf<number | null | undefined>()
    })
})

describe('UpdateTaskPayload', () => {
    it('should be partial', () => {
        const payload: UpdateTaskPayload = {}

        expectTypeOf(payload).toEqualTypeOf<Partial<StoreTaskPayload>>()
    })
})