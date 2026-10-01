import React from 'react';
import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Divider,
    useTheme,
    Avatar
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    Description as ResumeIcon,
    Assignment as EvaluationIcon,
    LibraryBooks as LibraryIcon,
    TrendingUp as AnalyticsIcon,
    Security as SecurityIcon,
    Feedback as FeedbackIcon,
    Grade as GradeIcon,
    Logout as LogoutIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const drawerWidth = 280;

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const theme = useTheme();

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
        { text: 'New Evaluation', icon: <EvaluationIcon />, path: '/new-evaluation' },
        { text: 'Test Library', icon: <LibraryIcon />, path: '/library' },
        { text: 'Feedback History', icon: <FeedbackIcon />, path: '/feedback-history' },
        { text: 'Grade Explanation', icon: <GradeIcon />, path: '/grade-explanation' },
        { text: 'Skill Profile', icon: <AnalyticsIcon />, path: '/skill-profile' },
        { text: 'Profile', icon: <ResumeIcon />, path: '/profile' },
        { text: 'Security', icon: <SecurityIcon />, path: '/security' },
    ];

    const handleLogout = () => {
        localStorage.removeItem('isLoggedIn');
        navigate('/login');
    };

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                [`& .MuiDrawer-paper`]: {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    bgcolor: '#0f172a', // Dark Navy
                    color: 'white',
                    borderRight: 'none'
                },
            }}
        >
            <Box sx={{ p: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: theme.palette.primary.main, fontWeight: 800 }}>AI</Avatar>
                <Typography variant="h6" fontWeight="800" sx={{ letterSpacing: 1 }}>
                    EIGHTHEX
                </Typography>
            </Box>

            <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />

            <Box sx={{ overflow: 'auto', mt: 2 }}>
                <List sx={{ px: 2 }}>
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                                <ListItemButton
                                    onClick={() => navigate(item.path)}
                                    sx={{
                                        borderRadius: 3,
                                        bgcolor: isActive ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                                        color: isActive ? '#3b82f6' : 'rgba(255,255,255,0.7)',
                                        '&:hover': {
                                            bgcolor: 'rgba(255,255,255,0.05)',
                                        }
                                    }}
                                >
                                    <ListItemIcon sx={{ color: 'inherit', minWidth: 45 }}>
                                        {item.icon}
                                    </ListItemIcon>
                                    <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: 600 }} />
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>
            </Box>

            <Box sx={{ mt: 'auto', p: 2 }}>
                <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)', mb: 2 }} />
                <List>
                    <ListItem disablePadding>
                        <ListItemButton
                            onClick={handleLogout}
                            sx={{
                                borderRadius: 3,
                                color: '#ef4444',
                                '&:hover': {
                                    bgcolor: 'rgba(239, 68, 68, 0.1)',
                                }
                            }}
                        >
                            <ListItemIcon sx={{ color: 'inherit', minWidth: 45 }}>
                                <LogoutIcon />
                            </ListItemIcon>
                            <ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 600 }} />
                        </ListItemButton>
                    </ListItem>
                </List>
            </Box>
        </Drawer>
    );
};

export default Sidebar;
