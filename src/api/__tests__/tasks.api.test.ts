import { describe, it, expect, afterEach, vi } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import api from '../axios.instance'
import {
    getTasks, createTask, updateTask,
    deleteTask, getOverdueTasks, getTasksByProject,
} from '../tasks.api'
import type { Task, StoreTaskPayload, UpdateTaskPayload } from '@/types/task.types'

vi.mock('@/store/auth.store', () => ({
    useAuthStore: {
        getState: () => ({ token: 'fake-token', logout: vi.fn() }),
    },
}))

const mock = new MockAdapter(api)

const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: 1,
    title: 'Fix bug',
    description: 'Fix the login bug',
    status: 'todo',
    deadline: null,
    project_id: null,
    user_id: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
})

describe('tasks.api', () => {
    afterEach(() => mock.reset())

    describe('getTasks()', () => {
        it('sends GET to /task-management/tasks', async () => {
            mock.onGet('/task-management/tasks').reply(200, { data: [] })

            await getTasks()

            expect(mock.history.get[0].url).toBe('/task-management/tasks')
        })

        it('returns array of tasks', async () => {
            const tasks = [makeTask({ id: 1 }), makeTask({ id: 2, title: 'Write tests' })]
            mock.onGet('/task-management/tasks').reply(200, { data: tasks })

            const result = await getTasks()

            expect(result).toHaveLength(2)
            expect(result[0].title).toBe('Fix bug')
            expect(result[1].title).toBe('Write tests')
        })

        it('returns empty array when no tasks exist', async () => {
            mock.onGet('/task-management/tasks').reply(200, { data: [] })

            const result = await getTasks()

            expect(result).toEqual([])
        })
    })

    describe('createTask()', () => {
        const payload: StoreTaskPayload = {
            title: 'New task',
            description: 'Task description',
            status: 'todo',
        }

        it('sends POST to /task-management/tasks with payload', async () => {
            mock.onPost('/task-management/tasks').reply(201, { data: makeTask(payload) })

            await createTask(payload)

            expect(mock.history.post[0].url).toBe('/task-management/tasks')
            expect(JSON.parse(mock.history.post[0].data)).toEqual(payload)
        })

        it('returns the created task', async () => {
            const created = makeTask({ ...payload, id: 5 })
            mock.onPost('/task-management/tasks').reply(201, { data: created })

            const result = await createTask(payload)

            expect(result.id).toBe(5)
            expect(result.title).toBe('New task')
            expect(result.status).toBe('todo')
        })

        it('sends deadline when provided', async () => {
            const withDeadline: StoreTaskPayload = { ...payload, deadline: '2024-12-31T23:59' }
            mock.onPost('/task-management/tasks').reply(201, { data: makeTask(withDeadline) })

            await createTask(withDeadline)

            expect(JSON.parse(mock.history.post[0].data).deadline).toBe('2024-12-31T23:59')
        })
    })

    describe('updateTask()', () => {
        const payload: UpdateTaskPayload = { status: 'done' }

        it('sends PUT to /task-management/tasks/:id', async () => {
            mock.onPut('/task-management/tasks/1').reply(200, { data: makeTask({ status: 'done' }) })

            await updateTask(1, payload)

            expect(mock.history.put[0].url).toBe('/task-management/tasks/1')
            expect(JSON.parse(mock.history.put[0].data)).toEqual(payload)
        })

        it('returns the updated task', async () => {
            mock.onPut('/task-management/tasks/1').reply(200, { data: makeTask({ status: 'done' }) })

            const result = await updateTask(1, payload)

            expect(result.status).toBe('done')
        })

        it('can update title only', async () => {
            const titleUpdate: UpdateTaskPayload = { title: 'Updated title' }
            mock.onPut('/task-management/tasks/3').reply(200, { data: makeTask({ id: 3, title: 'Updated title' }) })

            const result = await updateTask(3, titleUpdate)

            expect(result.title).toBe('Updated title')
        })
    })

    describe('deleteTask()', () => {
        it('sends DELETE to /task-management/tasks/:id', async () => {
            mock.onDelete('/task-management/tasks/1').reply(204)

            await deleteTask(1)

            expect(mock.history.delete[0].url).toBe('/task-management/tasks/1')
        })

        it('returns void on success', async () => {
            mock.onDelete('/task-management/tasks/1').reply(204)

            const result = await deleteTask(1)

            expect(result).toBeUndefined()
        })

        it('throws when task not found (404)', async () => {
            mock.onDelete('/task-management/tasks/999').reply(404)

            await expect(deleteTask(999)).rejects.toThrow()
        })
    })

    describe('getOverdueTasks()', () => {
        it('sends GET to /task-management/tasks/overdue', async () => {
            mock.onGet('/task-management/tasks/overdue').reply(200, { data: [] })

            await getOverdueTasks()

            expect(mock.history.get[0].url).toBe('/task-management/tasks/overdue')
        })

        it('returns overdue tasks', async () => {
            const overdue = [
                makeTask({ id: 1, deadline: '2023-01-01T00:00:00Z', status: 'todo' }),
                makeTask({ id: 2, deadline: '2023-06-01T00:00:00Z', status: 'in_progress' }),
            ]
            mock.onGet('/task-management/tasks/overdue').reply(200, { data: overdue })

            const result = await getOverdueTasks()

            expect(result).toHaveLength(2)
            expect(result[0].status).toBe('todo')
        })
    })

    describe('getTasksByProject()', () => {
        it('sends GET to /task-management/tasks/by-project/:id', async () => {
            mock.onGet('/task-management/tasks/by-project/5').reply(200, { data: [] })

            await getTasksByProject(5)

            expect(mock.history.get[0].url).toBe('/task-management/tasks/by-project/5')
        })

        it('returns tasks belonging to the project', async () => {
            const projectTasks = [
                makeTask({ id: 1, project_id: 5 }),
                makeTask({ id: 2, project_id: 5, title: 'Another task' }),
            ]
            mock.onGet('/task-management/tasks/by-project/5').reply(200, { data: projectTasks })

            const result = await getTasksByProject(5)

            expect(result).toHaveLength(2)
            expect(result[0].project_id).toBe(5)
        })
    })
})