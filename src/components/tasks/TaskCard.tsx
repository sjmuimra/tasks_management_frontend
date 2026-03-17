import { Card, CardContent, Box, Typography, IconButton, Tooltip } from '@mui/material'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import { Task } from '@/types/task.types'
import TaskStatusChip from './TaskStatusChip'
import { formatDate, isOverdue } from '@/utils/date.utils'

interface Props {
    task: Task
    onEdit?: (task: Task) => void
    onDelete?: (task: Task) => void
}

const styles = {
    card: (overdue: boolean) => ({
        borderLeft: overdue ? '3px solid #FF4444' : '3px solid transparent',
    }),
    cardContent: {
        p: 2,
        '&:last-child': { pb: 2 },
    },
    row: {
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 1,
    },
    body: {
        flex: 1,
        minWidth: 0,
    },
    title: (isDone: boolean) => ({
        fontWeight: 600,
        mb: 0.5,
        textDecoration: isDone ? 'line-through' : 'none',
        color: isDone ? 'text.secondary' : 'text.primary',
    }),
    description: {
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        mb: 1.5,
    },
    meta: {
        display: 'flex',
        alignItems: 'center',
        gap: 1,
    },
    deadline: (overdue: boolean) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        color: overdue ? 'error.main' : 'text.secondary',
    }),
    deadlineText: (overdue: boolean) => ({
        fontWeight: overdue ? 700 : 400,
    }),
    calendarIcon: {
        fontSize: 12,
    },
    actions: {
        display: 'flex',
        gap: 0.5,
    },
    editButton: {
        color: 'text.secondary',
    },
    deleteButton: {
        color: 'text.secondary',
        '&:hover': { color: 'error.main' },
    },
}

export default function TaskCard({ task, onEdit, onDelete }: Props) {
    const overdue = isOverdue(task.deadline) && task.status !== 'done'

    return (
        <Card sx={styles.card(overdue)}>
            <CardContent sx={styles.cardContent}>
                <Box sx={styles.row}>
                    <Box sx={styles.body}>
                        <Typography variant="body1" noWrap sx={styles.title(task.status === 'done')}>
                            {task.title}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={styles.description}>
                            {task.description}
                        </Typography>

                        <Box sx={styles.meta}>
                            <TaskStatusChip status={task.status} />
                            {task.deadline && (
                                <Box sx={styles.deadline(overdue)}>
                                    <CalendarTodayOutlinedIcon sx={styles.calendarIcon} />
                                    <Typography variant="caption" sx={styles.deadlineText(overdue)}>
                                        {formatDate(task.deadline)}
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </Box>

                    {(onEdit || onDelete) && (
                        <Box sx={styles.actions}>
                            {onEdit && (
                                <Tooltip title="Edit">
                                    <IconButton size="small" onClick={() => onEdit(task)} sx={styles.editButton}>
                                        <EditOutlinedIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}
                            {onDelete && (
                                <Tooltip title="Delete">
                                    <IconButton size="small" onClick={() => onDelete(task)} sx={styles.deleteButton}>
                                        <DeleteOutlineIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}
                        </Box>
                    )}
                </Box>
            </CardContent>
        </Card>
    )
}