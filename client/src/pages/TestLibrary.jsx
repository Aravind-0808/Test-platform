import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Chip, Button, Stack, CircularProgress
} from '@mui/material';
import { PlayArrow as PlayIcon, Assessment as AssessmentIcon, AccessTime as TimeIcon, TrendingUp as TrendingIcon, Feedback as FeedbackIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import apiClient from '../config/api';

const TestLibrary = () => {
    const navigate = useNavigate();
    const [tests, setTests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTests();
    }, []);

    const fetchTests = async () => {
        try {
            const response = await apiClient.get('/tests/results');
            console.log('Test results response:', response.data);
            setTests(response.data || []);
        } catch (error) {
            console.error('Error fetching tests:', error);
            setTests([]);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (tests.length === 0) {
        return (
            <Box sx={{ p: 3 }}>
                <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                    <AssessmentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Test Library
                </Typography>
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary">
                        No tests available yet.
                    </Typography>
                    <Button 
                        variant="contained" 
                        sx={{ mt: 2 }}
                        onClick={() => navigate('/test-area')}
                    >
                        Start Your First Test
                    </Button>
                </Paper>
            </Box>
        );
    }

    // Calculate overview stats
    const totalTests = tests.length;
    const averageScore = totalTests > 0 ? Math.round(tests.reduce((sum, test) => sum + test.percentage, 0) / totalTests) : 0;
    const averageTime = totalTests > 0 ? Math.round(tests.reduce((sum, test) => sum + test.time_taken, 0) / totalTests / 60) : 0;

    const getScoreColor = (score) => {
        if (score >= 90) return 'success';
        if (score >= 80) return 'primary';
        if (score >= 70) return 'warning';
        return 'error';
    };

    const StatCard = ({ title, value, icon, color }) => (
        <Paper
            elevation={0}
            sx={{
                p: 3,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                background: 'linear-gradient(180deg, #ffffff 0%, #fcfcfd 100%)',
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 12px 24px -10px rgba(0,0,0,0.08)',
                    borderColor: color
                }
            }}
        >
            <Stack direction="row" justifyContent="space-between" spacing={2}>
                <Box>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight="600">
                        {title}
                    </Typography>
                    <Typography variant="h4" fontWeight="800" sx={{ my: 0.5 }}>
                        {value}
                    </Typography>
                </Box>
                <Box sx={{
                    p: 1.5,
                    height: 'fit-content',
                    borderRadius: 3,
                    bgcolor: `${color}15`,
                    color: color,
                }}>
                    {React.cloneElement(icon, { fontSize: 'medium' })}
                </Box>
            </Stack>
        </Paper>
    );

    return (
        <Box sx={{ pt: 2, pb: 4 }}>
            <Typography variant="h5" fontWeight="800" sx={{ mb: 1 }}>Test History</Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
                Review your past performance and retake evaluations.
            </Typography>

            {/* Overview Stats */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 4 }}>
                <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
                    <StatCard title="Total Tests" value={totalTests} icon={<AssessmentIcon />} color="#3b82f6" />
                </Box>
                <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
                    <StatCard title="Avg. Score" value={`${averageScore}%`} icon={<TrendingIcon />} color="#10b981" />
                </Box>
                <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
                    <StatCard title="Avg. Time" value={`${averageTime} min`} icon={<TimeIcon />} color="#f59e0b" />
                </Box>
            </Box>

            {/* Test History Table */}
            <Paper sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: 'grey.50' }}>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Test Name</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Category</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Date</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Score</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Time Taken</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {tests.map((test, index) => (
                                <TableRow key={test._id || index} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                                    <TableCell sx={{ py: 2 }}>
                                        <Typography variant="body1" fontWeight="600">
                                            {test.skills ? test.skills.join(', ') + ' Test' : 'Test'}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, maxWidth: 300 }}>
                                            {test.skills && test.skills.length > 0 ? (
                                                test.skills.slice(0, 3).map((skill, idx) => (
                                                    <Chip
                                                        key={idx}
                                                        label={skill}
                                                        size="small"
                                                        sx={{ 
                                                            fontSize: '0.75rem',
                                                            height: '24px',
                                                            borderRadius: 1
                                                        }}
                                                    />
                                                ))
                                            ) : (
                                                <Chip
                                                    label={test.difficulty || 'General'}
                                                    size="small"
                                                    sx={{ 
                                                        fontSize: '0.75rem',
                                                        height: '24px',
                                                        borderRadius: 1
                                                    }}
                                                />
                                            )}
                                            {test.skills && test.skills.length > 3 && (
                                                <Chip
                                                    label={`+${test.skills.length - 3}`}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{ 
                                                        fontSize: '0.75rem',
                                                        height: '24px',
                                                        borderRadius: 1
                                                    }}
                                                />
                                            )}
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        {test.created_at ? new Date(test.created_at).toLocaleDateString() : 'N/A'}
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Chip
                                            label={`${test.percentage?.toFixed(0) || 0}%`}
                                            color={getScoreColor(test.percentage || 0)}
                                            size="small"
                                            sx={{ borderRadius: 1 }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        {Math.floor(test.time_taken / 60)} min {test.time_taken % 60} sec
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Chip
                                            label={test.status || 'Completed'}
                                            color={test.status === 'Passed' ? 'success' : 'warning'}
                                            size="small"
                                            variant="outlined"
                                            sx={{ borderRadius: 1 }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            startIcon={<FeedbackIcon />}
                                            onClick={() => navigate('/feedback-history')}
                                            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                                        >
                                            View Feedback
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
};

export default TestLibrary;
