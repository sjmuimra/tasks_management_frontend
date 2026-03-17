import { Card, CardContent, Box, Typography, IconButton, Tooltip } from '@mui/material'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import { Project } from '@/types/project.types'

interface Props {
    project: Project
    onEdit?: (project: Project) => void
    onDelete?: (project: Project) => void
    onClick?: (project: Project) => void
}

const styles = {
    card: (clickable: boolean) => ({
        cursor: clickable ? 'pointer' : 'default',
        transition: 'all 0.15s ease',
        '&:hover': clickable
            ? { transform: 'translateY(-1px)', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }
            : {},
    }),
    cardContent: {
        p: 2.5,
        '&:last-child': { pb: 2.5 },
    },
    row: {
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
    },
    body: {
        flex: 1,
        minWidth: 0,
    },
    name: {
        fontWeight: 700,
        mb: 0.5,
    },
    description: {
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        mb: 1.5,
    },
    taskCount: {
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
    },
    taskCountIcon: {
        fontSize: 13,
        color: 'text.secondary',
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

export default function ProjectCard({ project, onEdit, onDelete, onClick }: Props) {
    return (
        <Card sx={styles.card(!!onClick)} onClick={() => onClick?.(project)}>
            <CardContent sx={styles.cardContent}>
                <Box sx={styles.row}>
                    <Box sx={styles.body}>
                        <Typography variant="body1" noWrap sx={styles.name}>
                            {project.name}
                        </Typography>

                        {project.description && (
                            <Typography variant="body2" color="text.secondary" sx={styles.description}>
                                {project.description}
                            </Typography>
                        )}

                        {project.tasks_count !== undefined && (
                            <Box sx={styles.taskCount}>
                                <CheckBoxOutlinedIcon sx={styles.taskCountIcon} />
                                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                    {project.tasks_count} {project.tasks_count === 1 ? 'task' : 'tasks'}
                                </Typography>
                            </Box>
                        )}
                    </Box>

                    {(onEdit || onDelete) && (
                        <Box sx={styles.actions} onClick={(e) => e.stopPropagation()}>
                            {onEdit && (
                                <Tooltip title="Edit">
                                    <IconButton size="small" onClick={() => onEdit(project)} sx={styles.editButton}>
                                        <EditOutlinedIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}
                            {onDelete && (
                                <Tooltip title="Delete">
                                    <IconButton size="small" onClick={() => onDelete(project)} sx={styles.deleteButton}>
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