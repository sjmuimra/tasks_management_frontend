import api from './axios.instance'
import { Task, StoreTaskPayload, UpdateTaskPayload } from '@/types/task.types'

export const getTasks = async (): Promise<Task[]> => {
    const response = await api.get<{ data: Task[] }>('/task-management/tasks')
    return response.data.data
}

export const createTask = async (payload: StoreTaskPayload): Promise<Task> => {
    const response = await api.post<{ data: Task }>('/task-management/tasks', payload)
    return response.data.data
}

export const updateTask = async (id: number, payload: UpdateTaskPayload): Promise<Task> => {
    const response = await api.put<{ data: Task }>(`/task-management/tasks/${id}`, payload)
    return response.data.data
}

export const deleteTask = async (id: number): Promise<void> => {
    await api.delete(`/task-management/tasks/${id}`)
}

export const getOverdueTasks = async (): Promise<Task[]> => {
    const response = await api.get<{ data: Task[] }>('/task-management/tasks/overdue')
    return response.data.data
}

export const getTasksByProject = async (projectId: number): Promise<Task[]> => {
    const response = await api.get<{ data: Task[] }>(`/task-management/tasks/by-project/${projectId}`)
    return response.data.data
}