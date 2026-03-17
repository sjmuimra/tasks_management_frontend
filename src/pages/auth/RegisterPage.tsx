import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Box, TextField, Button, Typography, Alert, Stack } from '@mui/material'
import { register as registerApi } from '@/api/auth.api'
import { useAuthStore } from '@/store/auth.store'

const schema = z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Invalid email'),
    password: z.string().min(8, 'Min 8 characters'),
    password_confirmation: z.string().min(1, 'Please confirm your password'),
}).refine((d) => d.password === d.password_confirmation, {
    message: 'Passwords do not match',
    path: ['password_confirmation'],
})
type FormValues = z.infer<typeof schema>

const styles = {
    root: {
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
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

export default function RegisterPage() {
    const navigate = useNavigate()
    const setAuth = useAuthStore((state) => state.setAuth)
    const [error, setError] = useState<string | null>(null)

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
        resolver: zodResolver(schema),
    })

    const onSubmit = async (values: FormValues) => {
        setError(null)
        try {
            const res = await registerApi(values)
            setAuth(res.token, res.user)
            navigate('/')
        } catch {
            setError('Registration failed. Please try again.')
        }
    }

    return (
        <Box sx={styles.root}>
            <Box sx={styles.formPanel}>
                <Box sx={styles.formInner}>
                    <Typography variant="h4" sx={styles.heading}>Create an account</Typography>
                    <Typography variant="body2" color="text.secondary" mb={4}>Fill in the details below</Typography>

                    {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                        <Stack spacing={2.5}>
                            <TextField label="Full name" fullWidth
                                       {...register('name')} error={!!errors.name} helperText={errors.name?.message} />
                            <TextField label="Email" type="email" fullWidth
                                       {...register('email')} error={!!errors.email} helperText={errors.email?.message} />
                            <TextField label="Password" type="password" fullWidth
                                       {...register('password')} error={!!errors.password} helperText={errors.password?.message} />
                            <TextField label="Confirm password" type="password" fullWidth
                                       {...register('password_confirmation')} error={!!errors.password_confirmation} helperText={errors.password_confirmation?.message} />
                            <Button type="submit" variant="contained" fullWidth size="large" disabled={isSubmitting}>
                                {isSubmitting ? 'Creating account...' : 'Create account'}
                            </Button>
                        </Stack>
                    </Box>

                    <Typography variant="body2" color="text.secondary" sx={styles.footer}>
                        Already have an account?{' '}
                        <Link to="/login" style={styles.footerLink}>Sign in</Link>
                    </Typography>
                </Box>
            </Box>
        </Box>
    )
}