export type TaskStatus = 'todo' | 'in_progress' | 'done'

export interface Task {
    id: number
    title: string
    description: string
    status: TaskStatus
    deadline: string | null
    project_id: number | null
    user_id: number
    created_at: string
    updated_at: string
}

export interface StoreTaskPayload {
    title: string
    description: string
    status: TaskStatus
    deadline?: string | null
    project_id?: number | null
}

export type UpdateTaskPayload = Partial<StoreTaskPayload>