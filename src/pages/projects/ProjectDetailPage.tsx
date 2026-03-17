import { useParams, useNavigate } from 'react-router-dom'
import { Box, Button, Typography, Skeleton, Card, CardContent } from '@mui/material'
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import { useQuery } from '@tanstack/react-query'
import { getProject } from '@/api/projects.api'
import { getTasksByProject } from '@/api/tasks.api'
import PageHeader from '@/components/common/PageHeader'
import TaskCard from '@/components/tasks/TaskCard'

const styles = {
    root: {
        p: 4,
    },
    backButton: {
        mb: 3,
        color: 'text.secondary',
    },
    sectionTitle: {
        fontWeight: 700,
        mb: 2,
    },
    taskList: {
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
    },
    emptyState: {
        textAlign: 'center',
        py: 6,
    },
    emptyIcon: {
        fontSize: 40,
        color: 'text.disabled',
        mb: 1,
    },
}

export default function ProjectDetailPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const projectId = Number(id)

    const { data: project, isLoading: projectLoading } = useQuery({
        queryKey: ['projects', projectId],
        queryFn: () => getProject(projectId),
    })
    const { data: tasks, isLoading: tasksLoading } = useQuery({
        queryKey: ['tasks', 'by-project', projectId],
        queryFn: () => getTasksByProject(projectId),
    })

    return (
        <Box sx={styles.root}>
            <Button startIcon={<ArrowBackOutlinedIcon />} onClick={() => navigate('/projects')} sx={styles.backButton}>
                Back to Projects
            </Button>

            {projectLoading
                ? <Skeleton height={60} width="40%" sx={{ mb: 3 }} />
                : <PageHeader title={project?.name ?? ''} subtitle={project?.description ?? undefined} />
            }

            <Typography variant="h6" sx={styles.sectionTitle}>Tasks</Typography>

            {tasksLoading ? (
                <Box sx={styles.taskList}>
                    {[1, 2, 3].map(i => <Skeleton key={i} height={90} variant="rounded" />)}
                </Box>
            ) : !tasks?.length ? (
                <Card>
                    <CardContent sx={styles.emptyState}>
                        <CheckBoxOutlinedIcon sx={styles.emptyIcon} />
                        <Typography color="text.secondary">No tasks in this project yet.</Typography>
                    </CardContent>
                </Card>
            ) : (
                <Box sx={styles.taskList}>
                    {tasks.map(task => <TaskCard key={task.id} task={task} />)}
                </Box>
            )}
        </Box>
    )
}