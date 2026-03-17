import api from './axios.instance'
import { Project, StoreProjectPayload, UpdateProjectPayload } from '@/types/project.types'

export const getProjects = async (): Promise<Project[]> => {
    const response = await api.get<{ data: Project[] }>('/task-management/projects')
    return response.data.data
}

export const getProject = async (id: number): Promise<Project> => {
    const response = await api.get<{ data: Project }>(`/task-management/projects/${id}`)
    return response.data.data
}

export const createProject = async (payload: StoreProjectPayload): Promise<Project> => {
    const response = await api.post<{ data: Project }>('/task-management/projects', payload)
    return response.data.data
}

export const updateProject = async (id: number, payload: UpdateProjectPayload): Promise<Project> => {
    const response = await api.put<{ data: Project }>(`/task-management/projects/${id}`, payload)
    return response.data.data
}

export const deleteProject = async (id: number): Promise<void> => {
    await api.delete(`/task-management/projects/${id}`)
}