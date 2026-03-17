import { Box, Card, CardContent, Typography, Skeleton } from '@mui/material'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import { useQuery } from '@tanstack/react-query'
import { getOverdueTasks } from '@/api/tasks.api'
import PageHeader from '@/components/common/PageHeader'
import TaskCard from '@/components/tasks/TaskCard'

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
        color: '#00C851',
        mb: 1.5,
    },
}

export default function OverdueTasksPage() {
    const { data: tasks, isLoading } = useQuery({ queryKey: ['tasks', 'overdue'], queryFn: getOverdueTasks })

    return (
        <Box sx={styles.root}>
            <PageHeader title="Overdue Tasks" subtitle="Tasks past their deadline that are not yet done" />

            {isLoading ? (
                <Box sx={styles.taskList}>
                    {[1, 2, 3].map(i => <Skeleton key={i} height={90} variant="rounded" />)}
                </Box>
            ) : !tasks?.length ? (
                <Card>
                    <CardContent sx={styles.emptyState}>
                        <WarningAmberOutlinedIcon sx={styles.emptyIcon} />
                        <Typography variant="h6" fontWeight={600} mb={0.5}>All caught up!</Typography>
                        <Typography color="text.secondary">You have no overdue tasks.</Typography>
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