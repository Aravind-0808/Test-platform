import React, { useState, useEffect } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Box,
    Avatar,
    Menu,
    MenuItem,
    Button,
    Tooltip,
    Chip
} from '@mui/material';
import {
    NotificationsNone as NotificationsIcon,
    Add as AddIcon,
    Circle as CircleIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import apiClient from '../config/api';

const Topbar = () => {
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState(null);
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const response = await apiClient.get('/auth/me');
                console.log('User data from API:', response.data);
                setUserData(response.data);
            } catch (error) {
                console.error('Failed to fetch user data:', error);
            }
        };
        fetchUserData();
    }, []);

    const getInitials = (name) => {
        if (!name) return '??';
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    return (
        <AppBar
            position="sticky"
            elevation={0}
            sx={{
                bgcolor: 'white',
                color: 'text.primary',
                borderBottom: '1px solid',
                borderColor: 'divider',
                zIndex: (theme) => theme.zIndex.drawer + 1
            }}
        >
            <Toolbar sx={{ justifyContent: 'flex-end', gap: 2 }}>

                <Box sx={{ flexShrink: 0 }}>
                    <Tooltip title="Account settings">
                        <IconButton onClick={handleMenu} sx={{ p: 0 }}>
                            <Avatar
                                alt={userData?.full_name || 'User'}
                                sx={{ 
                                    width: 40, 
                                    height: 40, 
                                    border: '2px solid', 
                                    borderColor: 'primary.light',
                                    bgcolor: 'primary.main',
                                    fontWeight: 700,
                                    fontSize: '0.875rem'
                                }}
                            >
                                {getInitials(userData?.full_name)}
                            </Avatar>
                        </IconButton>
                    </Tooltip>
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleClose}
                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    >
                        <MenuItem onClick={() => { handleClose(); navigate('/profile'); }}>Profile</MenuItem>
                        <MenuItem onClick={() => { handleClose(); navigate('/security'); }}>Account Settings</MenuItem>
                        <Divider />
                        <MenuItem onClick={() => {
                            handleClose();
                            localStorage.removeItem('isLoggedIn');
                            navigate('/login');
                        }}>Logout</MenuItem>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

// Simple Divider for Menu
const Divider = () => <Box sx={{ my: 1, borderTop: '1px solid', borderColor: 'divider' }} />;

export default Topbar;
