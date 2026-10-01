import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Chip, Button, Stack, LinearProgress, CircularProgress,
    Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import {
    Feedback as FeedbackIcon, Grade as GradeIcon, Assessment as AssessmentIcon,
    TrendingUp as TrendingIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import apiClient from '../config/api';

const FeedbackHistory = () => {
    const navigate = useNavigate();
    const [testHistory, setTestHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTest, setSelectedTest] = useState(null);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);

    useEffect(() => {
        fetchTestHistory();
    }, []);

    const fetchTestHistory = async () => {
        try {
            const response = await apiClient.get('/tests/history');
            console.log('Test history response:', response.data);
            setTestHistory(response.data);
        } catch (error) {
            console.error('Error fetching test history:', error);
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

    if (testHistory.length === 0) {
        return (
            <Box sx={{ p: 3 }}>
                <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                    <FeedbackIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Test History
                </Typography>
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary">
                        No test history available yet.
                    </Typography>
                    <Button
                        variant="contained"
                        sx={{ mt: 2 }}
                        onClick={() => navigate('/test-area')}
                    >
                        Take Your First Test
                    </Button>
                </Paper>
            </Box>
        );
    }

    // Calculate overview stats
    const totalTests = testHistory.length;
    const passedTests = testHistory.filter(f => f.status === 'Passed').length;
    const averageScore = totalTests > 0 ? Math.round(testHistory.reduce((sum, feedback) => sum + (feedback.score || feedback.percentage || 0), 0) / totalTests) : 0;
    const averageGrade = totalTests > 0 ? testHistory.reduce((sum, feedback) => {
        const gradePoints = { 'A+': 4.0, 'A': 4.0, 'B+': 3.5, 'B': 3.0, 'C': 2.0 };
        return sum + (gradePoints[feedback.grade] || 0);
    }, 0) / totalTests : 0;

    const getGradeColor = (grade) => {
        if (grade === 'A+' || grade === 'A') return 'success';
        if (grade === 'B+' || grade === 'B') return 'primary';
        if (grade === 'C' || grade === 'D') return 'warning';
        return 'error';
    };

    const getStatusColor = (status) => {
        if (status === 'Passed' || status === 'Excellent') return 'success';
        if (status === 'Good' || status === 'Above Average') return 'primary';
        if (status === 'Needs Improvement' || status === 'Satisfactory') return 'warning';
        return 'error';
    };

    const getScoreColor = (score) => {
        if (score >= 90) return '#10b981';
        if (score >= 80) return '#3b82f6';
        if (score >= 70) return '#f59e0b';
        return '#ef4444';
    };

    const StatCard = ({ title, value, icon, color, subtitle }) => (
        <Paper
            elevation={0}
            sx={{
                p: 3,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                background: 'linear-gradient(180deg, #ffffff 0%, #fcfcfd 100%)',
                flex: '1 1 300px',
                minWidth: 0
            }}
        >
            <Stack direction="row" justifyContent="space-between" spacing={2}>
                <Box>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight="600">
                        {title}
                    </Typography>
                    <Typography variant="h5" fontWeight="800" sx={{ my: 0.5 }}>
                        {value}
                    </Typography>
                    {subtitle && (
                        <Typography variant="caption" color="text.secondary">
                            {subtitle}
                        </Typography>
                    )}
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
            <Typography variant="h5" fontWeight="800" sx={{ mb: 1 }}>Test Feedback History</Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
                Review detailed feedback and performance analysis from your test attempts.
            </Typography>

            {/* Overview Stats */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 4 }}>
                <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
                    <StatCard
                        title="Total Tests"
                        value={totalTests}
                        icon={<AssessmentIcon />}
                        color="#3b82f6"
                    />
                </Box>
                <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
                    <StatCard
                        title="Average Score"
                        value={`${averageScore}%`}
                        icon={<GradeIcon />}
                        color="#10b981"
                        subtitle={`${averageGrade.toFixed(1)} GPA`}
                    />
                </Box>
                <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
                    <StatCard
                        title="Tests Passed"
                        value={`${passedTests}/${totalTests}`}
                        icon={<TrendingIcon />}
                        color="#f59e0b"
                    />
                </Box>
            </Box>

            {/* Test Feedback History Table */}
            <Paper sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: 'grey.50' }}>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Test Name</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Score</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Grade</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Feedback</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Date</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {testHistory.map((feedback) => (
                                <TableRow key={feedback._id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                                    <TableCell sx={{ py: 2 }}>
                                        <Box>
                                            <Typography variant="body2" fontWeight="600">
                                                {feedback.skills.join(', ')} Test
                                            </Typography>
                                            <Typography variant="caption" color="textSecondary">
                                                {feedback.difficulty.charAt(0).toUpperCase() + feedback.difficulty.slice(1)} • {Math.floor(feedback.time_taken / 60)} min {feedback.time_taken % 60} sec
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Box sx={{ width: 60 }}>
                                                <LinearProgress
                                                    variant="determinate"
                                                    value={feedback.score || feedback.percentage || 0}
                                                    sx={{
                                                        height: 8,
                                                        borderRadius: 4,
                                                        bgcolor: 'grey.200',
                                                        '& .MuiLinearProgress-bar': {
                                                            bgcolor: getScoreColor(feedback.score || feedback.percentage || 0),
                                                            borderRadius: 4
                                                        }
                                                    }}
                                                />
                                            </Box>
                                            <Typography variant="body2" fontWeight="600">
                                                {(feedback.score || feedback.percentage || 0).toFixed ? (feedback.score || feedback.percentage).toFixed(1) : (feedback.score || feedback.percentage || 0)}%
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Chip
                                            label={feedback.grade}
                                            color={getGradeColor(feedback.grade)}
                                            size="small"
                                            sx={{ borderRadius: 1, fontWeight: 600 }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Chip
                                            label={feedback.status}
                                            color={getStatusColor(feedback.status)}
                                            size="small"
                                            sx={{ borderRadius: 1 }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ py: 2, maxWidth: 400 }}>
                                        <Paper
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                bgcolor: 'background.default',
                                                borderLeft: '4px solid',
                                                borderColor: 'primary.main',
                                                borderRadius: 1
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: 'vertical',
                                                    mb: 1.5,
                                                    fontStyle: 'italic',
                                                    color: 'text.secondary'
                                                }}
                                            >
                                                {feedback.feedback}
                                            </Typography>
                                            <Stack spacing={0.5}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    <Chip
                                                        label={`${feedback.strengths.length} Strengths`}
                                                        size="small"
                                                        color="success"
                                                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                                                    />
                                                    <Chip
                                                        label={`${feedback.improvements.length} To Improve`}
                                                        size="small"
                                                        color="warning"
                                                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                                                    />
                                                </Box>
                                            </Stack>
                                        </Paper>
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Typography variant="body2">
                                            {new Date(feedback.created_at).toLocaleDateString()}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            startIcon={<FeedbackIcon />}
                                            onClick={() => {
                                                setSelectedTest(feedback);
                                                setViewDialogOpen(true);
                                            }}
                                            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                                        >
                                            View
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Full Feedback Dialog */}
            <Dialog
                open={viewDialogOpen}
                onClose={() => setViewDialogOpen(false)}
                maxWidth="md"
                fullWidth
            >
                {selectedTest && (
                    <>
                        <DialogTitle>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                        {selectedTest.skills.join(', ')} Test - Detailed Feedback
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {new Date(selectedTest.created_at).toLocaleDateString()} • {selectedTest.difficulty.charAt(0).toUpperCase() + selectedTest.difficulty.slice(1)}
                                    </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    <Chip label={`${selectedTest.percentage?.toFixed(1)}%`} color="primary" />
                                    <Chip label={`Grade: ${selectedTest.grade}`} color={getGradeColor(selectedTest.grade)} />
                                </Box>
                            </Box>
                        </DialogTitle>
                        <DialogContent dividers>
                            <Stack spacing={3}>
                                <Box>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'primary.main' }}>
                                        AI Feedback
                                    </Typography>
                                    <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                                        <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
                                            {selectedTest.feedback}
                                        </Typography>
                                    </Paper>
                                </Box>

                                <Box>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'success.main' }}>
                                        Strengths ({selectedTest.strengths.length})
                                    </Typography>
                                    <Paper sx={{ p: 2, bgcolor: 'success.light' }}>
                                        <Stack spacing={1}>
                                            {selectedTest.strengths.map((strength, index) => (
                                                <Typography key={index} variant="body2" sx={{ lineHeight: 1.6 }}>
                                                    • {strength}
                                                </Typography>
                                            ))}
                                        </Stack>
                                    </Paper>
                                </Box>

                                <Box>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'warning.main' }}>
                                        Areas to Improve ({selectedTest.improvements.length})
                                    </Typography>
                                    <Paper sx={{ p: 2, bgcolor: 'warning.light' }}>
                                        <Stack spacing={1}>
                                            {selectedTest.improvements.map((improvement, index) => (
                                                <Typography key={index} variant="body2" sx={{ lineHeight: 1.6 }}>
                                                    • {improvement}
                                                </Typography>
                                            ))}
                                        </Stack>
                                    </Paper>
                                </Box>
                            </Stack>
                        </DialogContent>
                        <DialogActions sx={{ p: 2 }}>
                            <Button
                                onClick={() => setViewDialogOpen(false)}
                                variant="contained"
                            >
                                Close
                            </Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </Box>
    );
};

export default FeedbackHistory;