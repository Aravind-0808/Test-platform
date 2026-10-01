import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Button, Stack, TextField, Avatar, Divider, CircularProgress, Alert, Dialog, DialogContent } from '@mui/material';
import { CloudUpload as CloudUploadIcon, Description as DescriptionIcon, Person as PersonIcon } from '@mui/icons-material';
import apiClient from '../config/api';

const Profile = () => {
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);

    const fetchProfile = async () => {
        try {
            const response = await apiClient.get('/auth/me');
            setUserData(response.data);
        } catch (err) {
            console.error('Profile fetch error:', err);
            setError(err.response?.data?.detail || 'Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ pt: 2, pb: 4 }}>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    if (!userData) {
        return (
            <Box sx={{ pt: 2, pb: 4 }}>
                <Alert severity="warning">No user data available</Alert>
            </Box>
        );
    }

    // Extract resume name from path
    const resumeName = userData.resume_path ? userData.resume_path.split('/').pop() : null;
    const uploadDate = userData.created_at ? new Date(userData.created_at).toLocaleDateString() : 'Unknown';

    const handleViewResume = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://127.0.0.1:8000/auth/me/resume', {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                responseType: 'blob'
            });

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', resumeName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Resume download error:', err);
            setError('Failed to download resume');
        }
    };

    const handleUploadResume = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setUploading(true);
        setAnalyzing(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('resume', file);

            await apiClient.put('/auth/me/resume', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            // Refresh profile data
            await fetchProfile();
            setAnalyzing(false);
        } catch (err) {
            console.error('Resume upload error:', err);
            setError(err.response?.data?.detail || 'Failed to upload resume');
            setAnalyzing(false);
        } finally {
            setUploading(false);
        }
    };

    return (
        <Box sx={{ pt: 2, pb: 4 }}>
            <Typography variant="h5" fontWeight="800" sx={{ mb: 1 }}>User Profile</Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
                View and manage your profile information and resume.
            </Typography>

            {/* Profile Information */}
            <Paper sx={{ p: 4, borderRadius: 2, border: '1px solid #e2e8f0', mb: 4 }}>
                <Stack spacing={3}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main' }}>
                            <PersonIcon sx={{ fontSize: 40 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h5" fontWeight="700">{userData.full_name || userData.username}</Typography>
                            <Typography variant="body2" color="textSecondary">Profile Information</Typography>
                        </Box>
                    </Box>

                    <Divider />

                    <TextField
                        fullWidth
                        label="Full Name"
                        value={userData.full_name || ''}
                        variant="outlined"
                        InputProps={{ readOnly: true }}
                    />
                    <TextField
                        fullWidth
                        label="Email Address"
                        value={userData.email}
                        variant="outlined"
                        type="email"
                        InputProps={{ readOnly: true }}
                    />
                </Stack>
            </Paper>

            {/* Resume Section */}
            <Paper sx={{ p: 4, borderRadius: 2, border: '1px solid #e2e8f0' }}>
                <Typography variant="h6" fontWeight="700" sx={{ mb: 3 }}>Resume Management</Typography>
                
                <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ mb: 2, fontWeight: 600 }}>
                        Current Resume
                    </Typography>
                    {resumeName ? (
                        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                            <Stack direction="row" spacing={2} alignItems="center">
                                <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: '#eff6ff', color: '#3b82f6' }}>
                                    <DescriptionIcon />
                                </Box>
                                <Box sx={{ flexGrow: 1 }}>
                                    <Typography variant="body1" fontWeight="600">{resumeName}</Typography>
                                    <Typography variant="body2" color="textSecondary">Uploaded {uploadDate}</Typography>
                                </Box>
                            </Stack>
                        </Paper>
                    ) : (
                        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                            <Typography variant="body1" color="textSecondary">No resume uploaded yet</Typography>
                        </Paper>
                    )}
                </Box>

                <Divider sx={{ my: 3 }} />

                <Box>
                    <Typography variant="body2" sx={{ mb: 2, fontWeight: 600 }}>
                        Upload New Resume
                    </Typography>
                    <Button
                        component="label"
                        variant="outlined"
                        fullWidth
                        startIcon={<CloudUploadIcon />}
                        disabled={uploading}
                        sx={{
                            py: 2,
                            borderStyle: 'dashed',
                            borderRadius: 2,
                            textTransform: 'none'
                        }}
                    >
                        {uploading ? 'Uploading...' : 'Click to upload new resume (DOC, DOCX)'}
                        <input
                            type="file"
                            hidden
                            accept=".doc,.docx"
                            onChange={handleUploadResume}
                        />
                    </Button>
                </Box>
            </Paper>

            {/* AI Analyzing Dialog */}
            <Dialog
                open={analyzing}
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        p: 2,
                        minWidth: 400
                    }
                }}
            >
                <DialogContent>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                        <CircularProgress size={60} thickness={4} sx={{ mb: 3 }} />
                        <Typography variant="h6" fontWeight="700" gutterBottom>
                            🤖 AI is Analyzing Your Resume
                        </Typography>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                            Extracting skills and updating your profile...
                        </Typography>
                        <Box sx={{ 
                            display: 'flex', 
                            justifyContent: 'center', 
                            gap: 0.5,
                            '& .dot': {
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                bgcolor: 'primary.main',
                                animation: 'pulse 1.4s infinite ease-in-out',
                            },
                            '& .dot:nth-of-type(1)': {
                                animationDelay: '0s',
                            },
                            '& .dot:nth-of-type(2)': {
                                animationDelay: '0.2s',
                            },
                            '& .dot:nth-of-type(3)': {
                                animationDelay: '0.4s',
                            },
                            '@keyframes pulse': {
                                '0%, 80%, 100%': {
                                    opacity: 0.3,
                                },
                                '40%': {
                                    opacity: 1,
                                }
                            }
                        }}>
                            <Box className="dot" />
                            <Box className="dot" />
                            <Box className="dot" />
                        </Box>
                    </Box>
                </DialogContent>
            </Dialog>
        </Box>
    );
};

export default Profile;
