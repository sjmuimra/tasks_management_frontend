import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
    Box, TextField, Select, MenuItem, FormControl,
    InputLabel, FormHelperText, Button, Stack,
} from '@mui/material'
import { Task, StoreTaskPayload, UpdateTaskPayload } from '@/types/task.types'
import { formatDeadlineInput } from '@/utils/date.utils'

const schema = z.object({
    title: z.string().min(1, 'Title is required').max(255),
    description: z.string().min(1, 'Description is required'),
    status: z.enum(['todo', 'in_progress', 'done']),
    deadline: z.string().optional().nullable(),
})
type FormValues = z.infer<typeof schema>

interface Props {
    task?: Task
    onSubmit: (data: StoreTaskPayload | UpdateTaskPayload) => void
    onCancel: () => void
    isLoading?: boolean
}

const styles = {
    form: {
        width: '100%',
    },
    actions: {
        pt: 1,
    },
}

export default function TaskForm({ task, onSubmit, onCancel, isLoading }: Props) {
    const { register, handleSubmit, control, reset, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { title: '', description: '', status: 'todo', deadline: null },
    })

    useEffect(() => {
        if (task) {
            reset({
                title: task.title,
                description: task.description,
                status: task.status,
                deadline: formatDeadlineInput(task.deadline),
            })
        }
    }, [task, reset])

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={styles.form}>
            <Stack spacing={2.5}>
                <TextField
                    label="Title"
                    fullWidth
                    {...register('title')}
                    error={!!errors.title}
                    helperText={errors.title?.message}
                />

                <TextField
                    label="Description"
                    fullWidth
                    multiline
                    rows={3}
                    {...register('description')}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                />

                <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                        <FormControl fullWidth error={!!errors.status}>
                            <InputLabel>Status</InputLabel>
                            <Select {...field} label="Status">
                                <MenuItem value="todo">To Do</MenuItem>
                                <MenuItem value="in_progress">In Progress</MenuItem>
                                <MenuItem value="done">Done</MenuItem>
                            </Select>
                            {errors.status && <FormHelperText>{errors.status.message}</FormHelperText>}
                        </FormControl>
                    )}
                />

                <TextField
                    label="Deadline (optional)"
                    type="datetime-local"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    {...register('deadline')}
                />

                <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={styles.actions}>
                    <Button variant="outlined" onClick={onCancel} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="contained" disabled={isLoading}>
                        {isLoading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
                    </Button>
                </Stack>
            </Stack>
        </Box>
    )
}