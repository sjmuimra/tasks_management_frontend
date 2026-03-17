import { useState } from 'react'
import {
    Box, Button, Dialog, DialogTitle, DialogContent,
    Grid, Skeleton, Typography, Card, CardContent, Alert,
} from '@mui/material'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getProjects, createProject, updateProject, deleteProject } from '@/api/projects.api'
import { Project, StoreProjectPayload, UpdateProjectPayload } from '@/types/project.types'
import PageHeader from '@/components/common/PageHeader'
import ProjectCard from '@/components/projects/ProjectCard'
import ProjectForm from '@/components/projects/ProjectForm'

const styles = {
    root: {
        p: 4,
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

export default function ProjectsPage() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [open, setOpen] = useState(false)
    const [editing, setEditing] = useState<Project | null>(null)
    const [error, setError] = useState<string | null>(null)

    const { data: projects, isLoading } = useQuery({ queryKey: ['projects'], queryFn: getProjects })

    const createMutation = useMutation({
        mutationFn: createProject,
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['projects'] }); setOpen(false) },
        onError: () => setError('Failed to create project.'),
    })
    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number; payload: UpdateProjectPayload }) => updateProject(id, payload),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['projects'] }); setOpen(false); setEditing(null) },
        onError: () => setError('Failed to update project.'),
    })
    const deleteMutation = useMutation({
        mutationFn: deleteProject,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
    })

    const handleOpenCreate = () => { setEditing(null); setError(null); setOpen(true) }
    const handleOpenEdit = (project: Project) => { setEditing(project); setError(null); setOpen(true) }
    const handleClose = () => { setOpen(false); setEditing(null); setError(null) }
    const handleDelete = (project: Project) => { if (confirm(`Delete "${project.name}"?`)) deleteMutation.mutate(project.id) }

    const handleSubmit = (data: StoreProjectPayload | UpdateProjectPayload) => {
        if (editing) updateMutation.mutate({ id: editing.id, payload: data })
        else createMutation.mutate(data as StoreProjectPayload)
    }

    return (
        <Box sx={styles.root}>
            <PageHeader
                title="Projects"
                subtitle={projects ? `${projects.length} project${projects.length !== 1 ? 's' : ''}` : undefined}
                action={
                    <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={handleOpenCreate}>
                        New Project
                    </Button>
                }
            />

            {isLoading ? (
                <Grid container spacing={2}>
                    {[1, 2, 3].map(i => (
                        <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
                            <Skeleton height={130} variant="rounded" />
                        </Grid>
                    ))}
                </Grid>
            ) : !projects?.length ? (
                <Card>
                    <CardContent sx={styles.emptyState}>
                        <FolderOutlinedIcon sx={styles.emptyIcon} />
                        <Typography variant="h6" fontWeight={600} mb={0.5}>No projects yet</Typography>
                        <Typography color="text.secondary" mb={3}>Create a project to organise your tasks</Typography>
                        <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={handleOpenCreate}>
                            Create Project
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <Grid container spacing={2}>
                    {projects.map(project => (
                        <Grid key={project.id} size={{ xs: 12, sm: 6, md: 4 }}>
                            <ProjectCard
                                project={project}
                                onEdit={handleOpenEdit}
                                onDelete={handleDelete}
                                onClick={(p) => navigate(`/projects/${p.id}`)}
                            />
                        </Grid>
                    ))}
                </Grid>
            )}

            <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
                <DialogTitle fontWeight={700}>{editing ? 'Edit Project' : 'New Project'}</DialogTitle>
                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    <Box sx={styles.dialogContent}>
                        <ProjectForm
                            project={editing ?? undefined}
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