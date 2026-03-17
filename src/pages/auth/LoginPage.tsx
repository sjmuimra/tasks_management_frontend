import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Box, TextField, Button, Typography, Alert, Stack } from '@mui/material'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import { login } from '@/api/auth.api'
import { useAuthStore } from '@/store/auth.store'

const schema = z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(1, 'Password is required'),
})
type FormValues = z.infer<typeof schema>

const styles = {
    root: {
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
    },
    brandPanel: {
        width: { xs: 0, md: '45%' },
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        justifyContent: 'space-between',
        bgcolor: '#0A0A0A',
        p: 6,
    },
    brandLogo: {
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
    },
    brandLogoIcon: {
        width: 34,
        height: 34,
        bgcolor: '#E8FF47',
        borderRadius: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    brandLogoCheckIcon: {
        color: '#0A0A0A',
        fontSize: 18,
    },
    brandLogoText: {
        color: '#FFFFFF',
        fontWeight: 700,
    },
    brandHeading: {
        color: '#FFFFFF',
        fontWeight: 700,
        letterSpacing: '-0.03em',
        mb: 2,
        lineHeight: 1.1,
    },
    brandAccent: {
        color: '#E8FF47',
    },
    brandSubtext: {
        color: 'rgba(255,255,255,0.5)',
    },
    brandFooter: {
        color: 'rgba(255,255,255,0.3)',
    },
    formPanel: {
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 4,
    },
    formInner: {
        width: '100%',
        maxWidth: 400,
    },
    heading: {
        fontWeight: 700,
        mb: 1,
    },
    footer: {
        mt: 3,
        textAlign: 'center',
    },
    footerLink: {
        color: '#0A0A0A',
        fontWeight: 600,
        textDecoration: 'none',
    },
}

export default function LoginPage() {
    const navigate = useNavigate()
    const setAuth = useAuthStore((state) => state.setAuth)
    const [error, setError] = useState<string | null>(null)

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
        resolver: zodResolver(schema),
    })

    const onSubmit = async (values: FormValues) => {
        setError(null)
        try {
            const res = await login(values)
            setAuth(res.token, res.user)
            navigate('/')
        } catch {
            setError('Invalid credentials. Please try again.')
        }
    }

    return (
        <Box sx={styles.root}>
            <Box sx={styles.brandPanel}>
                <Box sx={styles.brandLogo}>
                    <Box sx={styles.brandLogoIcon}>
                        <CheckBoxOutlinedIcon sx={styles.brandLogoCheckIcon} />
                    </Box>
                    <Typography variant="h6" sx={styles.brandLogoText}>TaskFlow</Typography>
                </Box>

                <Box>
                    <Typography variant="h2" sx={styles.brandHeading}>
                        Manage tasks.<br />
                        <Box component="span" sx={styles.brandAccent}>Ship faster.</Box>
                    </Typography>
                    <Typography sx={styles.brandSubtext}>
                        A focused task management system for teams that value clarity.
                    </Typography>
                </Box>

                <Typography variant="caption" sx={styles.brandFooter}>© 2024 TaskFlow</Typography>
            </Box>

            <Box sx={styles.formPanel}>
                <Box sx={styles.formInner}>
                    <Typography variant="h4" sx={styles.heading}>Welcome back</Typography>
                    <Typography variant="body2" color="text.secondary" mb={4}>Sign in to your account</Typography>

                    {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                        <Stack spacing={2.5}>
                            <TextField label="Email" type="email" fullWidth
                                       {...register('email')} error={!!errors.email} helperText={errors.email?.message} />
                            <TextField label="Password" type="password" fullWidth
                                       {...register('password')} error={!!errors.password} helperText={errors.password?.message} />
                            <Button type="submit" variant="contained" fullWidth size="large" disabled={isSubmitting}>
                                {isSubmitting ? 'Signing in...' : 'Sign in'}
                            </Button>
                        </Stack>
                    </Box>

                    <Typography variant="body2" color="text.secondary" sx={styles.footer}>
                        Don't have an account?{' '}
                        <Link to="/register" style={styles.footerLink}>Create one</Link>
                    </Typography>
                </Box>
            </Box>
        </Box>
    )
}