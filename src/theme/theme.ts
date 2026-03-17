import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
    palette: {
        primary: { main: '#0A0A0A', contrastText: '#FFFFFF' },
        secondary: { main: '#E8FF47', contrastText: '#0A0A0A' },
        error: { main: '#FF4444' },
        warning: { main: '#FF9500' },
        success: { main: '#00C851' },
        background: { default: '#F5F5F0', paper: '#FFFFFF' },
        divider: '#E8E8E4',
    },
    typography: {
        fontFamily: '"DM Sans", sans-serif',
        button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 6 },
    components: {
        MuiButton: {
            styleOverrides: {
                root: { boxShadow: 'none', '&:hover': { boxShadow: 'none' } },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: { border: '1px solid #E8E8E4', boxShadow: 'none' },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: 6,
                    '&.Mui-selected': {
                        background: '#0A0A0A',
                        color: '#FFFFFF',
                        '& .MuiListItemIcon-root': { color: '#E8FF47' },
                        '&:hover': { background: '#2C2C2C' },
                    },
                },
            },
        },
    },
})