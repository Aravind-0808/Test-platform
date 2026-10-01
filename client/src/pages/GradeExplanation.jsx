import React from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Chip, Stack, Divider
} from '@mui/material';
import {
    Grade as GradeIcon, CheckCircle as CheckIcon, Warning as WarningIcon,
    Error as ErrorIcon, Star as StarIcon
} from '@mui/icons-material';

const GradeExplanation = () => {
    const gradeExplanations = [
        {
            grade: 'A+',
            scoreRange: '95-100%',
            description: 'Outstanding Performance',
            criteria: 'Demonstrates exceptional mastery of all concepts. Solutions are innovative, efficient, and show deep understanding. Code is clean, well-documented, and follows best practices perfectly.',
            color: 'success',
            icon: <StarIcon />
        },
        {
            grade: 'A',
            scoreRange: '90-94%',
            description: 'Excellent Performance',
            criteria: 'Shows strong understanding of all major concepts. Solutions are correct, efficient, and well-structured. Minor improvements possible in optimization or advanced features.',
            color: 'success',
            icon: <CheckIcon />
        },
        {
            grade: 'B+',
            scoreRange: '85-89%',
            description: 'Good Performance',
            criteria: 'Demonstrates solid understanding of core concepts. Solutions work correctly but may lack some efficiency or advanced features. Shows good problem-solving skills.',
            color: 'primary',
            icon: <CheckIcon />
        },
        {
            grade: 'B',
            scoreRange: '80-84%',
            description: 'Above Average Performance',
            criteria: 'Shows adequate understanding of most concepts. Solutions are functional but may have some inefficiencies or missing edge cases. Basic requirements met.',
            color: 'primary',
            icon: <CheckIcon />
        },
        {
            grade: 'C',
            scoreRange: '70-79%',
            description: 'Satisfactory Performance',
            criteria: 'Demonstrates basic understanding but significant gaps exist. Solutions work for simple cases but fail on complex scenarios. Needs improvement in multiple areas.',
            color: 'warning',
            icon: <WarningIcon />
        },
        {
            grade: 'D',
            scoreRange: '40-69%',
            description: 'Below Average Performance',
            criteria: 'Shows minimal understanding of concepts. Solutions are incomplete or incorrect. Major concepts not grasped. Significant improvement needed.',
            color: 'warning',
            icon: <WarningIcon />
        },
        {
            grade: 'F',
            scoreRange: '0-39%',
            description: 'Unsatisfactory Performance',
            criteria: 'Does not demonstrate understanding of basic concepts. Solutions are largely incorrect or missing. Requires complete review of fundamentals.',
            color: 'error',
            icon: <ErrorIcon />
        }
    ];

    const getGradeColor = (grade) => {
        if (grade === 'A+' || grade === 'A') return 'success';
        if (grade === 'B+' || grade === 'B') return 'primary';
        if (grade === 'C' || grade === 'D') return 'warning';
        return 'error';
    };

    const getScoreColor = (scoreRange) => {
        const score = parseInt(scoreRange.split('-')[0]);
        if (score >= 90) return '#10b981';
        if (score >= 80) return '#3b82f6';
        if (score >= 70) return '#f59e0b';
        return '#ef4444';
    };

    return (
        <Box sx={{ pt: 2, pb: 4 }}>
            <Typography variant="h5" fontWeight="800" sx={{ mb: 1 }}>Grade Explanation</Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
                Understanding the grading system and criteria for test assessments.
            </Typography>

            {/* Grade Scale Overview */}
            <Paper sx={{ p: 3, mb: 4, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h6" fontWeight="700" sx={{ mb: 2 }}>
                    Grading Scale Overview
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                    Grades are assigned based on overall performance, including correctness, efficiency, code quality, and understanding of concepts.
                </Typography>

                <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', mb: 3 }}>
                    {gradeExplanations.map((grade) => (
                        <Box key={grade.grade} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip
                                label={`${grade.grade} (${grade.scoreRange})`}
                                color={getGradeColor(grade.grade)}
                                size="small"
                                sx={{ borderRadius: 1, fontWeight: 600 }}
                            />
                        </Box>
                    ))}
                </Stack>

                <Divider sx={{ my: 3 }} />

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckIcon sx={{ color: 'success.main', fontSize: 20 }} />
                        <Typography variant="body2">Passed</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <WarningIcon sx={{ color: 'warning.main', fontSize: 20 }} />
                        <Typography variant="body2">Needs Improvement</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ErrorIcon sx={{ color: 'error.main', fontSize: 20 }} />
                        <Typography variant="body2">Failed</Typography>
                    </Box>
                </Box>
            </Paper>

            {/* Detailed Grade Table */}
            <Paper sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: 'grey.50' }}>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Grade</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Score Range</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Description</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Criteria</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.875rem', py: 2 }}>Status</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {gradeExplanations.map((grade) => (
                                <TableRow key={grade.grade} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                                    <TableCell sx={{ py: 2 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Chip
                                                label={grade.grade}
                                                color={getGradeColor(grade.grade)}
                                                size="small"
                                                sx={{ borderRadius: 1, fontWeight: 600, fontSize: '0.875rem' }}
                                            />
                                            <Box sx={{
                                                p: 0.5,
                                                borderRadius: 1,
                                                bgcolor: `${grade.color}15`,
                                                color: `${grade.color}.main`,
                                            }}>
                                                {React.cloneElement(grade.icon, { fontSize: 'small' })}
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Typography
                                            variant="body2"
                                            fontWeight="600"
                                            sx={{ color: getScoreColor(grade.scoreRange) }}
                                        >
                                            {grade.scoreRange}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Typography variant="body2" fontWeight="600">
                                            {grade.description}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ py: 2, maxWidth: 400 }}>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                lineHeight: 1.5,
                                                color: 'text.secondary'
                                            }}
                                        >
                                            {grade.criteria}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ py: 2 }}>
                                        <Chip
                                            label={grade.grade === 'F' ? 'Failed' : grade.grade === 'D' || grade.grade === 'C' ? 'Needs Improvement' : 'Passed'}
                                            color={getGradeColor(grade.grade)}
                                            size="small"
                                            sx={{ borderRadius: 1 }}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Additional Information */}
            <Paper sx={{ p: 3, mt: 4, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h6" fontWeight="700" sx={{ mb: 2 }}>
                    Important Notes
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                        <GradeIcon sx={{ color: 'primary.main', mt: 0.5, fontSize: 20 }} />
                        <Typography variant="body2">
                            <strong>Holistic Assessment:</strong> Grades consider not just correctness but also code quality, efficiency, and understanding of concepts.
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                        <CheckIcon sx={{ color: 'success.main', mt: 0.5, fontSize: 20 }} />
                        <Typography variant="body2">
                            <strong>Passing Threshold:</strong> Grades A through C are considered passing. D and F require retaking the assessment.
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                        <WarningIcon sx={{ color: 'warning.main', mt: 0.5, fontSize: 20 }} />
                        <Typography variant="body2">
                            <strong>Improvement Focus:</strong> Feedback provided with each test helps identify specific areas for improvement.
                        </Typography>
                    </Box>
                </Box>
            </Paper>
        </Box>
    );
};

export default GradeExplanation;