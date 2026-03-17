import { describe, it, expectTypeOf } from 'vitest'
import {
    Project,
    StoreProjectPayload,
    UpdateProjectPayload
} from '../project.types'
import { Task } from '../task.types'

describe('Project type', () => {
    it('should allow optional tasks and tasks_count', () => {
        const project: Project = {
            id: 1,
            name: 'Project A',
            description: null,
            user_id: 1,
            created_at: '',
            updated_at: ''
        }

        expectTypeOf(project.tasks).toEqualTypeOf<Task[] | undefined>()
        expectTypeOf(project.tasks_count).toEqualTypeOf<number | undefined>()
    })
})

describe('StoreProjectPayload', () => {
    it('should allow optional description', () => {
        const payload: StoreProjectPayload = {
            name: 'New Project'
        }

        expectTypeOf(payload.description).toEqualTypeOf<string | null | undefined>()
    })
})

describe('UpdateProjectPayload', () => {
    it('should be partial', () => {
        const payload: UpdateProjectPayload = {}

        expectTypeOf(payload).toEqualTypeOf<Partial<StoreProjectPayload>>()
    })
})