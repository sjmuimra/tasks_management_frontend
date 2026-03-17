import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
    Box, Drawer, List, ListItem, ListItemButton, ListItemIcon,
    ListItemText, Typography, Avatar, Divider, IconButton, Tooltip,
} from '@mui/material'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import { useAuthStore } from '@/store/auth.store'
import { logout } from '@/api/auth.api'

const DRAWER_WIDTH = 250

const navItems = [
    { label: 'Dashboard', path: '/',             icon: <DashboardOutlinedIcon fontSize="small" /> },
    { label: 'Tasks',     path: '/tasks',         icon: <CheckBoxOutlinedIcon fontSize="small" /> },
    { label: 'Projects',  path: '/projects',      icon: <FolderOutlinedIcon fontSize="small" /> },
    { label: 'Overdue',   path: '/tasks/overdue', icon: <WarningAmberOutlinedIcon fontSize="small" /> },
]

const styles = {
    root: {
        display: 'flex',
        minHeight: '100vh',
        bgcolor: 'background.default',
    },
    drawer: {
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            border: 'none',
            borderRight: '1px solid',
            borderColor: 'divider',
            bgcolor: '#FAFAFA',
            display: 'flex',
            flexDirection: 'column',
        },
    },
    logoArea: {
        px: 3,
        py: 3,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
    },
    logoIcon: {
        width: 30,
        height: 30,
        bgcolor: 'primary.main',
        borderRadius: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoCheckIcon: {
        color: 'secondary.main',
        fontSize: 16,
    },
    logoText: {
        fontWeight: 700,
    },
    nav: {
        flex: 1,
        px: 2,
        py: 2,
    },
    navItem: {
        mb: 0.5,
    },
    navButton: {
        py: 1,
        px: 1.5,
    },
    navIcon: {
        minWidth: 34,
    },
    navLabel: {
        fontSize: '0.875rem',
        fontWeight: 500,
    },
    userArea: {
        px: 2,
        py: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
    },
    avatar: {
        width: 30,
        height: 30,
        bgcolor: 'primary.main',
        fontSize: '0.8rem',
        fontWeight: 700,
    },
    userInfo: {
        flex: 1,
        minWidth: 0,
    },
    userName: {
        fontWeight: 600,
    },
    logoutButton: {
        color: 'text.secondary',
        '&:hover': { color: 'error.main' },
    },
    main: {
        flex: 1,
        minHeight: '100vh',
        overflow: 'auto',
    },
}

export default function AppLayout() {
    const navigate = useNavigate()
    const location = useLocation()
    const { user, logout: storeLogout } = useAuthStore()
    const [loggingOut, setLoggingOut] = useState(false)

    const handleLogout = async () => {
        setLoggingOut(true)
        try { await logout() } finally { storeLogout(); navigate('/login') }
    }

    const isActive = (path: string) =>
        path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

    return (
        <Box sx={styles.root}>
            <Drawer variant="permanent" sx={styles.drawer}>
                <Box sx={styles.logoArea}>
                    <Box sx={styles.logoIcon}>
                        <CheckBoxOutlinedIcon sx={styles.logoCheckIcon} />
                    </Box>
                    <Typography variant="h6" sx={styles.logoText}>TaskFlow</Typography>
                </Box>

                <Divider />

                <Box sx={styles.nav}>
                    <List disablePadding>
                        {navItems.map((item) => (
                            <ListItem key={item.path} disablePadding sx={styles.navItem}>
                                <ListItemButton
                                    selected={isActive(item.path)}
                                    onClick={() => navigate(item.path)}
                                    sx={styles.navButton}
                                >
                                    <ListItemIcon sx={styles.navIcon}>{item.icon}</ListItemIcon>
                                    <ListItemText
                                        primary={item.label}
                                        primaryTypographyProps={styles.navLabel}
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                </Box>

                <Divider />

                <Box sx={styles.userArea}>
                    <Avatar sx={styles.avatar}>
                        {user?.name?.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={styles.userInfo}>
                        <Typography variant="body2" noWrap sx={styles.userName}>{user?.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                            {user?.role === 'admin' ? 'Administrator' : 'Member'}
                        </Typography>
                    </Box>
                    <Tooltip title="Logout">
                        <IconButton size="small" onClick={handleLogout} disabled={loggingOut} sx={styles.logoutButton}>
                            <LogoutOutlinedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Drawer>

            <Box component="main" sx={styles.main}>
                <Outlet />
            </Box>
        </Box>
    )
}