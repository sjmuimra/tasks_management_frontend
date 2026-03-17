import { describe, it, expect, afterEach, vi } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import api from '../axios.instance'
import {
    getProjects, getProject, createProject,
    updateProject, deleteProject,
} from '../projects.api'
import type { Project, StoreProjectPayload, UpdateProjectPayload } from '@/types/project.types'

vi.mock('@/store/auth.store', () => ({
    useAuthStore: {
        getState: () => ({ token: 'fake-token', logout: vi.fn() }),
    },
}))

const mock = new MockAdapter(api)

const makeProject = (overrides: Partial<Project> = {}): Project => ({
    id: 1,
    name: 'My Project',
    description: 'A test project',
    user_id: 1,
    tasks_count: 0,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

describe('projects.api', () => {
    afterEach(() => mock.reset())

    describe('getProjects()', () => {
        it('sends GET to /task-management/projects', async () => {
            mock.onGet('/task-management/projects').reply(200, { data: [] })

            await getProjects()

            expect(mock.history.get[0].url).toBe('/task-management/projects')
        })

        it('returns array of projects', async () => {
            const projects = [
                makeProject({ id: 1, name: 'Frontend' }),
                makeProject({ id: 2, name: 'Backend' }),
            ]
            mock.onGet('/task-management/projects').reply(200, { data: projects })

            const result = await getProjects()

            expect(result).toHaveLength(2)
            expect(result[0].name).toBe('Frontend')
            expect(result[1].name).toBe('Backend')
        })

        it('returns empty array when no projects exist', async () => {
            mock.onGet('/task-management/projects').reply(200, { data: [] })

            const result = await getProjects()

            expect(result).toEqual([])
        })
    })

    describe('getProject()', () => {
        it('sends GET to /task-management/projects/:id', async () => {
            mock.onGet('/task-management/projects/1').reply(200, { data: makeProject() })

            await getProject(1)

            expect(mock.history.get[0].url).toBe('/task-management/projects/1')
        })

        it('returns the correct project', async () => {
            const project = makeProject({ id: 3, name: 'Specific Project' })
            mock.onGet('/task-management/projects/3').reply(200, { data: project })

            const result = await getProject(3)

            expect(result.id).toBe(3)
            expect(result.name).toBe('Specific Project')
        })

        it('throws when project not found (404)', async () => {
            mock.onGet('/task-management/projects/999').reply(404)

            await expect(getProject(999)).rejects.toThrow()
        })
    })

    describe('createProject()', () => {
        const payload: StoreProjectPayload = {
            name: 'New Project',
            description: 'My new project',
        }

        it('sends POST to /task-management/projects with payload', async () => {
            mock.onPost('/task-management/projects').reply(201, { data: makeProject(payload) })

            await createProject(payload)

            expect(mock.history.post[0].url).toBe('/task-management/projects')
            expect(JSON.parse(mock.history.post[0].data)).toEqual(payload)
        })

        it('returns the created project', async () => {
            const created = makeProject({ ...payload, id: 10 })
            mock.onPost('/task-management/projects').reply(201, { data: created })

            const result = await createProject(payload)

            expect(result.id).toBe(10)
            expect(result.name).toBe('New Project')
        })

        it('creates project without description', async () => {
            const noDesc: StoreProjectPayload = { name: 'No Description Project' }
            mock.onPost('/task-management/projects').reply(201, { data: makeProject({ ...noDesc, description: null }) })

            const result = await createProject(noDesc)

            expect(result.description).toBeNull()
        })
    })

    describe('updateProject()', () => {
        const payload: UpdateProjectPayload = { name: 'Updated Name' }

        it('sends PUT to /task-management/projects/:id', async () => {
            mock.onPut('/task-management/projects/1').reply(200, { data: makeProject(payload) })

            await updateProject(1, payload)

            expect(mock.history.put[0].url).toBe('/task-management/projects/1')
            expect(JSON.parse(mock.history.put[0].data)).toEqual(payload)
        })

        it('returns the updated project', async () => {
            mock.onPut('/task-management/projects/1').reply(200, { data: makeProject({ name: 'Updated Name' }) })

            const result = await updateProject(1, payload)

            expect(result.name).toBe('Updated Name')
        })

        it('can update description only', async () => {
            const descUpdate: UpdateProjectPayload = { description: 'New description' }
            mock.onPut('/task-management/projects/2').reply(200, { data: makeProject({ id: 2, description: 'New description' }) })

            const result = await updateProject(2, descUpdate)

            expect(result.description).toBe('New description')
        })
    })

    describe('deleteProject()', () => {
        it('sends DELETE to /task-management/projects/:id', async () => {
            mock.onDelete('/task-management/projects/1').reply(204)

            await deleteProject(1)

            expect(mock.history.delete[0].url).toBe('/task-management/projects/1')
        })

        it('returns void on success', async () => {
            mock.onDelete('/task-management/projects/1').reply(204)

            const result = await deleteProject(1)

            expect(result).toBeUndefined()
        })

        it('throws when project not found (404)', async () => {
            mock.onDelete('/task-management/projects/999').reply(404)

            await expect(deleteProject(999)).rejects.toThrow()
        })
    })
})