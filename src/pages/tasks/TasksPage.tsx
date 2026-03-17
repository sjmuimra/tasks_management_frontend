import { useState } from 'react'
import {
    Box, Button, Dialog, DialogTitle, DialogContent,
    Skeleton, Typography, Card, CardContent, Alert,
} from '@mui/material'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getTasks, createTask, updateTask, deleteTask } from '@/api/tasks.api'
import { Task, StoreTaskPayload, UpdateTaskPayload } from '@/types/task.types'
import PageHeader from '@/components/common/PageHeader'
import TaskCard from '@/components/tasks/TaskCard'
import TaskForm from '@/components/tasks/TaskForm'

const styles = {
    root: {
        p: 4,
    },
    taskList: {
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
    },
    emptyState: {
        textAlign: 'center',
        py: 8,
    },
    emptyIcon: {
        fontSize: 48,
        color: 'text.disabled',
        mb: 1.5,
    },
    dialogContent: {
        pt: 1,
    },
}

export default function TasksPage() {
    const queryClient = useQueryClient()
    const [open, setOpen] = useState(false)
    const [editing, setEditing] = useState<Task | null>(null)
    const [error, setError] = useState<string | null>(null)

    const { data: tasks, isLoading } = useQuery({ queryKey: ['tasks'], queryFn: getTasks })

    const createMutation = useMutation({
        mutationFn: createTask,
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tasks'] }); setOpen(false) },
        onError: () => setError('Failed to create task.'),
    })
    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number; payload: UpdateTaskPayload }) => updateTask(id, payload),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tasks'] }); setOpen(false); setEditing(null) },
        onError: () => setError('Failed to update task.'),
    })
    const deleteMutation = useMutation({
        mutationFn: deleteTask,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
    })

    const handleOpenCreate = () => { setEditing(null); setError(null); setOpen(true) }
    const handleOpenEdit = (task: Task) => { setEditing(task); setError(null); setOpen(true) }
    const handleClose = () => { setOpen(false); setEditing(null); setError(null) }
    const handleDelete = (task: Task) => { if (confirm(`Delete "${task.title}"?`)) deleteMutation.mutate(task.id) }

    const handleSubmit = (data: StoreTaskPayload | UpdateTaskPayload) => {
        if (editing) updateMutation.mutate({ id: editing.id, payload: data })
        else createMutation.mutate(data as StoreTaskPayload)
    }

    return (
        <Box sx={styles.root}>
            <PageHeader
                title="Tasks"
                subtitle={tasks ? `${tasks.length} task${tasks.length !== 1 ? 's' : ''}` : undefined}
                action={
                    <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={handleOpenCreate}>
                        New Task
                    </Button>
                }
            />

            {isLoading ? (
                <Box sx={styles.taskList}>
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} height={90} variant="rounded" />)}
                </Box>
            ) : !tasks?.length ? (
                <Card>
                    <CardContent sx={styles.emptyState}>
                        <CheckBoxOutlinedIcon sx={styles.emptyIcon} />
                        <Typography variant="h6" fontWeight={600} mb={0.5}>No tasks yet</Typography>
                        <Typography color="text.secondary" mb={3}>Create your first task to get started</Typography>
                        <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={handleOpenCreate}>
                            Create Task
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <Box sx={styles.taskList}>
                    {tasks.map(task => (
                        <TaskCard key={task.id} task={task} onEdit={handleOpenEdit} onDelete={handleDelete} />
                    ))}
                </Box>
            )}

            <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
                <DialogTitle fontWeight={700}>{editing ? 'Edit Task' : 'New Task'}</DialogTitle>
                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    <Box sx={styles.dialogContent}>
                        <TaskForm
                            task={editing ?? undefined}
                            onSubmit={handleSubmit}
                            onCancel={handleClose}
                            isLoading={createMutation.isPending || updateMutation.isPending}
                        />
                    </Box>
                </DialogContent>
            </Dialog>
        </Box>
    )
}