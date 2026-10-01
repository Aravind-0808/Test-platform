import React, { useState } from 'react';
import {
    Box, Typography, Paper, TextField, Button, Stack, Alert,
    IconButton, InputAdornment, CircularProgress
} from '@mui/material';
import {
    Visibility, VisibilityOff, Security as SecurityIcon, Lock as LockIcon
} from '@mui/icons-material';
import apiClient from '../config/api';

const Security = () => {
    const [showPasswords, setShowPasswords] = useState({
        old: false,
        new: false,
        confirm: false
    });
    const [formData, setFormData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState({});
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleChange = (field) => (event) => {
        setFormData({ ...formData, [field]: event.target.value });
        // Clear errors when user starts typing
        if (errors[field]) {
            setErrors({ ...errors, [field]: '' });
        }
    };

    const togglePasswordVisibility = (field) => {
        setShowPasswords({ ...showPasswords, [field]: !showPasswords[field] });
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.oldPassword) {
            newErrors.oldPassword = 'Current password is required';
        }

        if (!formData.newPassword) {
            newErrors.newPassword = 'New password is required';
        } else if (formData.newPassword.length < 8) {
            newErrors.newPassword = 'Password must be at least 8 characters long';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your new password';
        } else if (formData.newPassword !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        if (formData.oldPassword === formData.newPassword) {
            newErrors.newPassword = 'New password must be different from current password';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMessage('');

        if (validateForm()) {
            setLoading(true);
            try {
                await apiClient.post('/users/change-password', {
                    old_password: formData.oldPassword,
                    new_password: formData.newPassword
                });

                setSuccess(true);
                setFormData({
                    oldPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });

                // Clear success message after 5 seconds
                setTimeout(() => setSuccess(false), 5000);
            } catch (error) {
                console.error('Error changing password:', error);
                setErrorMessage(error.response?.data?.detail || 'Failed to change password. Please try again.');
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <Box sx={{ pt: 2, pb: 4 }}>
            <Typography variant="h5" fontWeight="800" sx={{ mb: 1 }}>Security Settings</Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
                Manage your account security and password.
            </Typography>

            {success && (
                <Alert severity="success" sx={{ mb: 3 }}>
                    Password changed successfully!
                </Alert>
            )}

            {errorMessage && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {errorMessage}
                </Alert>
            )}

            <Paper sx={{ p: 4, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Stack spacing={1} sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{
                            p: 1.5,
                            borderRadius: 3,
                            bgcolor: '#dc262615',
                            color: '#dc2626',
                        }}>
                            <SecurityIcon fontSize="medium" />
                        </Box>
                        <Box>
                            <Typography variant="h6" fontWeight="700">Change Password</Typography>
                            <Typography variant="body2" color="textSecondary">
                                Update your account password
                            </Typography>
                        </Box>
                    </Box>
                </Stack>

                <form onSubmit={handleSubmit}>
                    <Stack spacing={3}>
                        <TextField
                            fullWidth
                            label="Current Password"
                            type={showPasswords.old ? 'text' : 'password'}
                            value={formData.oldPassword}
                            onChange={handleChange('oldPassword')}
                            error={!!errors.oldPassword}
                            helperText={errors.oldPassword}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockIcon color="action" />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => togglePasswordVisibility('old')}
                                            edge="end"
                                        >
                                            {showPasswords.old ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <TextField
                            fullWidth
                            label="New Password"
                            type={showPasswords.new ? 'text' : 'password'}
                            value={formData.newPassword}
                            onChange={handleChange('newPassword')}
                            error={!!errors.newPassword}
                            helperText={errors.newPassword}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockIcon color="action" />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => togglePasswordVisibility('new')}
                                            edge="end"
                                        >
                                            {showPasswords.new ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <TextField
                            fullWidth
                            label="Confirm New Password"
                            type={showPasswords.confirm ? 'text' : 'password'}
                            value={formData.confirmPassword}
                            onChange={handleChange('confirmPassword')}
                            error={!!errors.confirmPassword}
                            helperText={errors.confirmPassword}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockIcon color="action" />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => togglePasswordVisibility('confirm')}
                                            edge="end"
                                        >
                                            {showPasswords.confirm ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Box sx={{ mt: 2 }}>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                                Password requirements:
                            </Typography>
                            <Typography variant="caption" color="textSecondary" component="div">
                                • At least 8 characters long<br />
                                • Different from your current password<br />
                                • Must match the confirmation field
                            </Typography>
                        </Box>

                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            disabled={loading}
                            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
                            sx={{
                                mt: 2,
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 600
                            }}
                        >
                            {loading ? 'Updating...' : 'Update Password'}
                        </Button>
                    </Stack>
                </form>
            </Paper>
        </Box>
    );
};

export default Security;