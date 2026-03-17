import { Box, Typography } from '@mui/material'

interface Props {
    title: string
    subtitle?: string
    action?: React.ReactNode
}

const styles = {
    root: {
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        mb: 4,
        pb: 3,
        borderBottom: '1px solid',
        borderColor: 'divider',
    },
    title: {
        fontWeight: 700,
        letterSpacing: '-0.02em',
        mb: 0.5,
    },
}

export default function PageHeader({ title, subtitle, action }: Props) {
    return (
        <Box sx={styles.root}>
            <Box>
                <Typography variant="h4" sx={styles.title}>{title}</Typography>
                {subtitle && (
                    <Typography variant="body2" color="text.secondary">{subtitle}</Typography>
                )}
            </Box>
            {action && <Box>{action}</Box>}
        </Box>
    )
}