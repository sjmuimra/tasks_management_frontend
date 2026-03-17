import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Box, TextField, Button, Stack } from '@mui/material'
import { Project, StoreProjectPayload, UpdateProjectPayload } from '@/types/project.types'

const schema = z.object({
    name: z.string().min(1, 'Name is required').max(255),
    description: z.string().optional().nullable(),
})
type FormValues = z.infer<typeof schema>

interface Props {
    project?: Project
    onSubmit: (data: StoreProjectPayload | UpdateProjectPayload) => void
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

export default function ProjectForm({ project, onSubmit, onCancel, isLoading }: Props) {
    const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { name: '', description: '' },
    })

    useEffect(() => {
        if (project) reset({ name: project.name, description: project.description ?? '' })
    }, [project, reset])

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={styles.form}>
            <Stack spacing={2.5}>
                <TextField
                    label="Project Name"
                    fullWidth
                    {...register('name')}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                />

                <TextField
                    label="Description (optional)"
                    fullWidth
                    multiline
                    rows={3}
                    {...register('description')}
                />

                <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={styles.actions}>
                    <Button variant="outlined" onClick={onCancel} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="contained" disabled={isLoading}>
                        {isLoading ? 'Saving...' : project ? 'Update Project' : 'Create Project'}
                    </Button>
                </Stack>
            </Stack>
        </Box>
    )
}