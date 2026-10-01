import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Paper, Stack, Button, useTheme, IconButton, CircularProgress
} from '@mui/material';
import apiClient from '../config/api';
import {
    TrendingUp, Assessment, AccessTime, EmojiEvents,
    MoreVert as MoreIcon, AutoGraph as GraphIcon,
    TipsAndUpdates as InsightIcon, PlayArrow as PlayIcon,
    ArrowForward
} from '@mui/icons-material';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip as RechartsTooltip, ResponsiveContainer,
    BarChart, Bar, Cell
} from 'recharts';

// --- Styled Components & Constants ---

const StatCard = ({ title, value, icon, color, trend }) => (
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
                <Typography variant="h5" fontWeight="800" sx={{ my: 0.5 }}>
                    {value}
                </Typography>
                {trend && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />
                        <Typography variant="caption" color="success.main" fontWeight="700">
                            {trend}
                        </Typography>
                    </Box>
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

const Dashboard = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState({
        userName: 'User',
        avgScore: 0,
        testsCompleted: 0,
        streak: 0,
        skillsMastered: '0/0',
        performanceData: [],
        skillData: [],
        weakestSkill: null
    });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [resultsRes, skillsRes] = await Promise.all([
                apiClient.get('/tests/results'),
                apiClient.get('/tests/skills')
            ]);

            const testResults = resultsRes.data;
            const userSkills = skillsRes.data.skills || [];
            
            console.log('Test Results:', testResults);
            console.log('User Skills:', userSkills);

            // Calculate statistics
            const testsCompleted = testResults.length;
            const avgScore = testsCompleted > 0
                ? (testResults.reduce((sum, test) => sum + (test.percentage || 0), 0) / testsCompleted).toFixed(1)
                : 0;

            // Performance data (last 7 tests)
            const last7Tests = testResults.slice(0, 7).reverse();
            const performanceData = last7Tests.map((test, idx) => ({
                name: `Test ${idx + 1}`,
                score: test.percentage || 0
            }));

            // Skill proficiency data
            const skillStats = {};
            testResults.forEach(test => {
                (test.skills || []).forEach(skill => {
                    if (!skillStats[skill]) {
                        skillStats[skill] = { total: 0, count: 0 };
                    }
                    skillStats[skill].total += test.percentage || 0;
                    skillStats[skill].count += 1;
                });
            });

            const colors = ['#3b82f6', '#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
            const skillData = Object.entries(skillStats)
                .map(([name, stats], idx) => ({
                    name,
                    value: Math.round(stats.total / stats.count),
                    color: colors[idx % colors.length]
                }))
                .sort((a, b) => b.value - a.value)
                .slice(0, 6);

            // Find weakest skill
            const weakestSkill = skillData.length > 0
                ? skillData.reduce((min, skill) => skill.value < min.value ? skill : min)
                : null;

            // Calculate streak (placeholder - would need date logic)
            const streak = testsCompleted > 0 ? Math.min(testsCompleted, 7) : 0;

            // Skills mastered (score > 80%)
            const masteredSkills = skillData.filter(s => s.value >= 80).length;

            setDashboardData({
                userName: 'User',
                avgScore: `${avgScore}%`,
                testsCompleted,
                streak: `${streak} days`,
                skillsMastered: `${masteredSkills}/${skillData.length}`,
                performanceData,
                skillData,
                weakestSkill
            });
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ pt: { xs: 1, md: 2 }, pb: { xs: 2, md: 4 } }}>

            {/* --- Header Section --- */}
            <Box sx={{ mb: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
                <Box>
                    <Typography variant="h5" fontWeight="800" sx={{ letterSpacing: '-0.03em' }}>
                        Test Dashboard
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Welcome back, <b style={{ color: theme.palette.text.primary }}>{dashboardData.userName}</b>. Track your progress and start your next evaluation.
                    </Typography>
                </Box>
            </Box>

            {/* --- Stats Grid --- */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 4 }}>
                <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
                    <StatCard 
                        title="Avg. Test Score" 
                        value={dashboardData.avgScore} 
                        icon={<Assessment />} 
                        color="#3b82f6" 
                        trend={dashboardData.testsCompleted > 1 ? "Keep it up!" : null} 
                    />
                </Box>
                <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
                    <StatCard 
                        title="Tests Completed" 
                        value={dashboardData.testsCompleted} 
                        icon={<EmojiEvents />} 
                        color="#ec4899" 
                    />
                </Box>
                <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
                    <StatCard 
                        title="Study Streak" 
                        value={dashboardData.streak} 
                        icon={<AccessTime />} 
                        color="#f59e0b" 
                        trend={dashboardData.testsCompleted > 0 ? "Great progress!" : null} 
                    />
                </Box>
            </Box>

            {/* --- Main Content Section --- */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

                {/* Performance Chart */}
                <Box>
                    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                            <Box>
                                <Typography variant="h6" fontWeight="700">Weekly Test Performance</Typography>
                                <Typography variant="caption" color="text.secondary">Your test scores over the last 7 days</Typography>
                            </Box>
                            <IconButton size="small"><MoreIcon /></IconButton>
                        </Stack>

                        <Box sx={{ height: 350, width: '100%' }}>
                            {dashboardData.performanceData.length === 0 ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                    <Typography color="text.secondary">No test data available. Take your first test!</Typography>
                                </Box>
                            ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={dashboardData.performanceData}>
                                    <defs>
                                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.2} />
                                            <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                                        dy={10}
                                    />
                                    <YAxis hide />
                                    <RechartsTooltip
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="score"
                                        stroke={theme.palette.primary.main}
                                        strokeWidth={4}
                                        fillOpacity={1}
                                        fill="url(#colorScore)"
                                        activeDot={{ r: 6, strokeWidth: 0 }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                            )}
                        </Box>
                    </Paper>
                </Box>

                {/* Skill Breakdown */}
                <Box>
                    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                        <Typography variant="h6" fontWeight="700" sx={{ mb: 0.5 }}>Skill Proficiency</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ mb: 3, display: 'block' }}>Performance across different test categories</Typography>

                        <Box sx={{ height: 280, width: '100%' }}>
                            {dashboardData.skillData.length === 0 ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                    <Typography color="text.secondary">No skill data available yet.</Typography>
                                </Box>
                            ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={dashboardData.skillData} layout="vertical" margin={{ left: 0, right: 20 }}>
                                    <XAxis type="number" hide />
                                    <YAxis
                                        dataKey="name"
                                        type="category"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: theme.palette.text.primary, fontWeight: 600, fontSize: 13 }}
                                        width={100}
                                    />
                                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                                        {dashboardData.skillData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} opacity={0.8} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                            )}
                        </Box>
                    </Paper>
                </Box>
            </Box>
        </Box>
    );
};

export default Dashboard;