import { Box, Grid, Card, CardContent, Typography, Skeleton } from '@mui/material'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined'
import { useQuery } from '@tanstack/react-query'
import { getTasks, getOverdueTasks } from '@/api/tasks.api'
import { getProjects } from '@/api/projects.api'
import { useAuthStore } from '@/store/auth.store'
import PageHeader from '@/components/common/PageHeader'
import TaskCard from '@/components/tasks/TaskCard'

const styles = {
    root: {
        p: 4,
    },
    statsGrid: {
        mb: 4,
    },
    statCard: {
        p: 3,
    },
    statRow: {
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
    },
    statValue: {
        fontWeight: 700,
        lineHeight: 1,
        mb: 0.5,
    },
    statIcon: (bgcolor: string) => ({
        width: 44,
        height: 44,
        borderRadius: 2,
        bgcolor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    }),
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

interface StatCardProps {
    label: string
    value: number
    icon: React.ReactNode
    bgcolor: string
    loading?: boolean
}

function StatCard({ label, value, icon, bgcolor, loading }: StatCardProps) {
    return (
        <Card>
            <CardContent sx={styles.statCard}>
                <Box sx={styles.statRow}>
                    <Box>
                        {loading
                            ? <Skeleton width={48} height={40} />
                            : <Typography variant="h3" sx={styles.statValue}>{value}</Typography>
                        }
                        <Typography variant="body2" color="text.secondary" fontWeight={500}>{label}</Typography>
                    </Box>
                    <Box sx={styles.statIcon(bgcolor)}>{icon}</Box>
                </Box>
            </CardContent>
        </Card>
    )
}

export default function DashboardPage() {
    const user = useAuthStore((state) => state.user)
    const { data: tasks, isLoading: tasksLoading } = useQuery({ queryKey: ['tasks'], queryFn: getTasks })
    const { data: projects, isLoading: projectsLoading } = useQuery({ queryKey: ['projects'], queryFn: getProjects })
    const { data: overdueTasks, isLoading: overdueLoading } = useQuery({ queryKey: ['tasks', 'overdue'], queryFn: getOverdueTasks })

    const hour = new Date().getHours()
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

    return (
        <Box sx={styles.root}>
            <PageHeader
                title={`${greeting}, ${user?.name?.split(' ')[0]} 👋`}
                subtitle="Here's what's happening with your tasks today."
            />

            <Grid container spacing={2.5} sx={styles.statsGrid}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard label="Total Tasks" value={tasks?.length ?? 0}
                              icon={<CheckBoxOutlinedIcon sx={{ color: '#0A0A0A' }} />}
                              bgcolor="#E8FF47" loading={tasksLoading} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard label="In Progress" value={tasks?.filter(t => t.status === 'in_progress').length ?? 0}
                              icon={<TrendingUpOutlinedIcon sx={{ color: '#FF9500' }} />}
                              bgcolor="#FFF4E0" loading={tasksLoading} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard label="Projects" value={projects?.length ?? 0}
                              icon={<FolderOutlinedIcon sx={{ color: '#1976d2' }} />}
                              bgcolor="#E3F0FF" loading={projectsLoading} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard label="Overdue" value={overdueTasks?.length ?? 0}
                              icon={<WarningAmberOutlinedIcon sx={{ color: '#FF4444' }} />}
                              bgcolor="#FFF0F0" loading={overdueLoading} />
                </Grid>
            </Grid>

            <Typography variant="h6" sx={styles.sectionTitle}>Recent Tasks</Typography>

            {tasksLoading ? (
                <Box sx={styles.taskList}>
                    {[1, 2, 3].map(i => <Skeleton key={i} height={90} variant="rounded" />)}
                </Box>
            ) : !tasks?.length ? (
                <Card>
                    <CardContent sx={styles.emptyState}>
                        <CheckBoxOutlinedIcon sx={styles.emptyIcon} />
                        <Typography color="text.secondary">No tasks yet. Create your first task!</Typography>
                    </CardContent>
                </Card>
            ) : (
                <Box sx={styles.taskList}>
                    {tasks.slice(0, 5).map(task => <TaskCard key={task.id} task={task} />)}
                </Box>
            )}
        </Box>
    )
}