import { Chip } from '@mui/material'
import { TaskStatus } from '@/types/task.types'

const statusConfig: Record<TaskStatus, { label: string; bgcolor: string; color: string }> = {
    todo:        { label: 'To Do',       bgcolor: '#F0F0EB', color: '#6B6B6B' },
    in_progress: { label: 'In Progress', bgcolor: '#FFF4E0', color: '#FF9500' },
    done:        { label: 'Done',        bgcolor: '#E6FAF0', color: '#00C851' },
}

const styles = {
    chip: (bgcolor: string, color: string) => ({
        bgcolor,
        color,
        fontWeight: 700,
        fontSize: '0.72rem',
        border: 'none',
    }),
}

export default function TaskStatusChip({ status }: { status: TaskStatus }) {
    const { label, bgcolor, color } = statusConfig[status]
    return <Chip label={label} size="small" sx={styles.chip(bgcolor, color)} />
}