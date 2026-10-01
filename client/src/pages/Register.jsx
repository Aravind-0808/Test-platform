import React, { useState } from 'react';
import apiClient, { API_BASE_URL } from '../config/api';
import {
    Box,
    Button,
    TextField,
    Typography,
    Paper,
    Link,
    Stack,
    IconButton,
    InputAdornment,
    useTheme,
    useMediaQuery,
    Alert,
    CircularProgress,
    Snackbar,
    Dialog,
    DialogContent
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    CloudUpload as CloudUploadIcon
} from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';

const Register = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [showPassword, setShowPassword] = useState(false);
    const [resumeFile, setResumeFile] = useState(null);
    const [resumeName, setResumeName] = useState('');
    const [loading, setLoading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [error, setError] = useState('');
    const [openSnackbar, setOpenSnackbar] = useState(false);

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            setResumeFile(file);
            setResumeName(file.name);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const formDataToSend = new FormData();
        formDataToSend.append('email', formData.email);
        formDataToSend.append('password', formData.password);
        formDataToSend.append('full_name', formData.fullName);
        if (resumeFile) {
            formDataToSend.append('resume', resumeFile);
            setAnalyzing(true);
        }

        try {
            await apiClient.post('/auth/register', formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setAnalyzing(false);
            setOpenSnackbar(true);
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            console.error('Registration error:', err);
            setError(err.response?.data?.detail || 'Registration failed. Please try again.');
            setAnalyzing(false);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                p: { xs: 2, md: 4 }
            }}
        >
            <Paper
                elevation={6}
                sx={{
                    p: { xs: 4, md: 6 },
                    width: '100%',
                    maxWidth: 600,
                    borderRadius: 2,
                    bgcolor: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(10px)'
                }}
            >
                <Box sx={{ mb: 4, textAlign: 'center' }}>
                    <Typography variant="h4" fontWeight="800" gutterBottom color="primary">
                        Create Account
                    </Typography>
                    <Typography variant="body1" color="textSecondary">
                        Join thousands of professionals using AI to level up.
                    </Typography>
                </Box>

                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                <form onSubmit={handleSubmit}>
                    <Stack spacing={2.5}>
                        <TextField
                            fullWidth
                            label="Full Name"
                            name="fullName"
                            variant="outlined"
                            required
                            value={formData.fullName}
                            onChange={handleChange}
                            disabled={loading}
                        />
                        <TextField
                            fullWidth
                            label="Email Address"
                            name="email"
                            type="email"
                            variant="outlined"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            disabled={loading}
                        />
                        <TextField
                            fullWidth
                            label="Password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            variant="outlined"
                            required
                            value={formData.password}
                            onChange={handleChange}
                            disabled={loading}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        {/* Resume Quick-Drop */}
                        <Box sx={{ mt: 1 }}>
                            <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                                Resume Quick-Drop (Optional)
                            </Typography>
                            <Button
                                component="label"
                                variant="outlined"
                                fullWidth
                                startIcon={<CloudUploadIcon />}
                                disabled={loading}
                                sx={{
                                    py: 1.5,
                                    borderStyle: 'dashed',
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    color: resumeName ? 'success.main' : 'text.secondary',
                                    borderColor: resumeName ? 'success.main' : 'divider'
                                }}
                            >
                                {resumeName ? resumeName : 'Click to upload resume (DOC, DOCX)'}
                                <input
                                    type="file"
                                    hidden
                                    onChange={handleFileChange}
                                    accept=".doc,.docx"
                                />
                            </Button>
                        </Box>

                        <Button
                            type="submit"
                            variant="contained"
                            fullWidth
                            size="large"
                            disabled={loading}
                            sx={{
                                py: 1.5,
                                mt: 2,
                                borderRadius: 2,
                                fontWeight: 700,
                                fontSize: '1rem',
                                boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)',
                            }}
                        >
                            {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
                        </Button>
                    </Stack>
                </form>

                <Typography variant="body2" sx={{ mt: 4, textAlign: 'center' }}>
                    Already have an account?{' '}
                    <Link component={RouterLink} to="/login" sx={{ fontWeight: 700 }}>
                        Login
                    </Link>
                </Typography>
            </Paper>

            <Snackbar
                open={openSnackbar}
                autoHideDuration={6000}
                onClose={() => setOpenSnackbar(false)}
            >
                <Alert onClose={() => setOpenSnackbar(false)} severity="success" sx={{ width: '100%' }}>
                    Registration successful! Redirecting to login...
                </Alert>
            </Snackbar>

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
                            Extracting skills and building your profile...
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

export default Register;
