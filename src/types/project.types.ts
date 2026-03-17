import { Task } from './task.types'

export interface Project {
    id: number
    name: string
    description: string | null
    user_id: number
    tasks_count?: number
    tasks?: Task[]
    created_at: string
    updated_at: string
}

export interface StoreProjectPayload {
    name: string
    description?: string | null
}

export type UpdateProjectPayload = Partial<StoreProjectPayload>