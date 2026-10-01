import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Chip, Stack, Divider, Card, CardContent,
    LinearProgress, useTheme, Button, TextField, MenuItem, Dialog,
    DialogTitle, DialogContent, DialogActions, Fab, CircularProgress, Alert
} from '@mui/material';
import {
    Code as CodeIcon, Psychology as PsychologyIcon, TrendingUp as TrendingIcon,
    Assessment as AssessmentIcon, Build as BuildIcon, Language as LanguageIcon,
    Add as AddIcon
} from '@mui/icons-material';
import apiClient from '../config/api';

const SkillProfile = () => {
    const theme = useTheme();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [newSkill, setNewSkill] = useState({
        name: '',
        category: 'Technical Skills',
        proficiency: 50,
        level: 'Beginner'
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await apiClient.get('/auth/me');
                setUserData(response.data);
            } catch (err) {
                console.error('Profile fetch error:', err);
                setError(err.response?.data?.detail || 'Failed to load skills profile');
            } finally {
                setLoading(false);
            }
        };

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

    if (!userData || !userData.skills) {
        return (
            <Box sx={{ pt: 2, pb: 4 }}>
                <Alert severity="warning">No skills data available. Please upload a resume first.</Alert>
            </Box>
        );
    }

    // Organize skills by category
    const skillCategories = [
        {
            title: 'Technical Skills',
            icon: 'code',
            color: '#3b82f6',
            skills: userData.skills.filter(skill => skill.category === 'Technical Skills')
        },
        {
            title: 'Soft Skills',
            icon: 'psychology',
            color: '#10b981',
            skills: userData.skills.filter(skill => skill.category === 'Soft Skills')
        },
        {
            title: 'Domain Knowledge',
            icon: 'build',
            color: '#f59e0b',
            skills: userData.skills.filter(skill => skill.category === 'Domain Knowledge')
        },
        {
            title: 'Languages',
            icon: 'language',
            color: '#ec4899',
            skills: userData.skills.filter(skill => skill.category === 'Languages')
        }
    ].filter(category => category.skills.length > 0); // Only show categories with skills

    const handleAddSkill = () => {
        if (newSkill.name.trim()) {
            // For now, just close dialog. In future, could add API call to add skill manually
            setNewSkill({ name: '', category: 'Technical Skills', proficiency: 50, level: 'Beginner' });
            setOpenDialog(false);
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setNewSkill({ name: '', category: 'Technical Skills', proficiency: 50, level: 'Beginner' });
    };
    const getProficiencyColor = (proficiency) => {
        if (proficiency >= 80) return theme.palette.success.main;
        if (proficiency >= 60) return theme.palette.primary.main;
        if (proficiency >= 40) return theme.palette.warning.main;
        return theme.palette.error.main;
    };

    const getLevelColor = (level) => {
        switch (level) {
            case 'Advanced': return 'success';
            case 'Intermediate': return 'primary';
            case 'Beginner': return 'warning';
            case 'Native': return 'secondary';
            default: return 'default';
        }
    };

    const renderIcon = (iconName) => {
        switch (iconName) {
            case 'code': return <CodeIcon />;
            case 'psychology': return <PsychologyIcon />;
            case 'build': return <BuildIcon />;
            case 'language': return <LanguageIcon />;
            default: return <CodeIcon />;
        }
    };

    // Calculate overall stats
    const allSkills = userData.skills;
    const averageProficiency = allSkills.length > 0 ? Math.round(allSkills.reduce((sum, skill) => sum + skill.proficiency, 0) / allSkills.length) : 0;
    const advancedSkills = allSkills.filter(skill => skill.level === 'Advanced').length;
    const totalSkills = allSkills.length;

    return (
        <Box sx={{ pt: 2, pb: 4 }}>
            <Typography variant="h5" fontWeight="800" sx={{ mb: 1 }}>Skills Profile</Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
                Comprehensive overview of your skills extracted from your resume.
            </Typography>

            {/* Overview Stats */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 4 }}>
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
                                Total Skills
                            </Typography>
                            <Typography variant="h5" fontWeight="800" sx={{ my: 0.5 }}>
                                {totalSkills}
                            </Typography>
                        </Box>
                        <Box sx={{
                            p: 1.5,
                            height: 'fit-content',
                            borderRadius: 3,
                            bgcolor: '#3b82f615',
                            color: '#3b82f6',
                        }}>
                            <AssessmentIcon fontSize="medium" />
                        </Box>
                    </Stack>
                </Paper>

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
                                Avg. Proficiency
                            </Typography>
                            <Typography variant="h5" fontWeight="800" sx={{ my: 0.5 }}>
                                {averageProficiency}%
                            </Typography>
                        </Box>
                        <Box sx={{
                            p: 1.5,
                            height: 'fit-content',
                            borderRadius: 3,
                            bgcolor: '#10b98115',
                            color: '#10b981',
                        }}>
                            <TrendingIcon fontSize="medium" />
                        </Box>
                    </Stack>
                </Paper>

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
                                Advanced Skills
                            </Typography>
                            <Typography variant="h5" fontWeight="800" sx={{ my: 0.5 }}>
                                {advancedSkills}
                            </Typography>
                        </Box>
                        <Box sx={{
                            p: 1.5,
                            height: 'fit-content',
                            borderRadius: 3,
                            bgcolor: '#f59e0b15',
                            color: '#f59e0b',
                        }}>
                            <BuildIcon fontSize="medium" />
                        </Box>
                    </Stack>
                </Paper>
            </Box>

            {/* Skills by Category */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {skillCategories.map((category, categoryIndex) => (
                    <Paper key={categoryIndex} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
                            <Stack direction="row" spacing={2} alignItems="center">
                                <Box sx={{
                                    p: 1.5,
                                    borderRadius: 3,
                                    bgcolor: `${category.color}15`,
                                    color: category.color,
                                }}>
                                    {React.cloneElement(renderIcon(category.icon), { fontSize: 'medium' })}
                                </Box>
                                <Box>
                                    <Typography variant="h6" fontWeight="700">{category.title}</Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        {category.skills.length} skills • Avg: {Math.round(category.skills.reduce((sum, skill) => sum + skill.proficiency, 0) / category.skills.length)}%
                                    </Typography>
                                </Box>
                            </Stack>
                        </Box>

                        <Box sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
                                {category.skills.map((skill, skillIndex) => (
                                    <Chip
                                        key={skillIndex}
                                        label={`${skill.name} (${skill.proficiency}%)`}
                                        variant="outlined"
                                        color={getLevelColor(skill.level)}
                                        sx={{
                                            borderRadius: 2,
                                            fontWeight: 600,
                                            '& .MuiChip-label': { fontSize: '0.875rem' }
                                        }}
                                    />
                                ))}
                            </Box>

                            <Stack spacing={2}>
                                {category.skills.map((skill, skillIndex) => (
                                    <Box key={skillIndex}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                            <Typography variant="body2" fontWeight="600">{skill.name}</Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Chip
                                                    label={skill.level}
                                                    size="small"
                                                    color={getLevelColor(skill.level)}
                                                    sx={{ borderRadius: 1, fontSize: '0.75rem' }}
                                                />
                                                <Typography variant="caption" color="textSecondary" fontWeight="600">
                                                    {skill.proficiency}%
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <LinearProgress
                                            variant="determinate"
                                            value={skill.proficiency}
                                            sx={{
                                                height: 8,
                                                borderRadius: 4,
                                                bgcolor: 'grey.200',
                                                '& .MuiLinearProgress-bar': {
                                                    bgcolor: getProficiencyColor(skill.proficiency),
                                                    borderRadius: 4
                                                }
                                            }}
                                        />
                                    </Box>
                                ))}
                            </Stack>
                        </Box>
                    </Paper>
                ))}
            </Box>

            {/* Add Skill Dialog - Hidden for now */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>Add New Skill</DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ pt: 1 }}>
                        <TextField
                            fullWidth
                            label="Skill Name"
                            value={newSkill.name}
                            onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                            placeholder="e.g., React, Python, Leadership"
                        />
                        <TextField
                            select
                            fullWidth
                            label="Category"
                            value={newSkill.category}
                            onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                        >
                            <MenuItem value="Technical Skills">Technical Skills</MenuItem>
                            <MenuItem value="Soft Skills">Soft Skills</MenuItem>
                            <MenuItem value="Domain Knowledge">Domain Knowledge</MenuItem>
                            <MenuItem value="Languages">Languages</MenuItem>
                        </TextField>
                        <TextField
                            select
                            fullWidth
                            label="Proficiency Level"
                            value={newSkill.level}
                            onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                        >
                            <MenuItem value="Beginner">Beginner</MenuItem>
                            <MenuItem value="Intermediate">Intermediate</MenuItem>
                            <MenuItem value="Advanced">Advanced</MenuItem>
                            <MenuItem value="Native">Native</MenuItem>
                        </TextField>
                        <Box>
                            <Typography variant="body2" gutterBottom>
                                Proficiency: {newSkill.proficiency}%
                            </Typography>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={newSkill.proficiency}
                                onChange={(e) => setNewSkill({ ...newSkill, proficiency: parseInt(e.target.value) })}
                                style={{ width: '100%', height: '6px', borderRadius: '3px' }}
                            />
                        </Box>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog} color="inherit">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleAddSkill}
                        variant="contained"
                        disabled={!newSkill.name.trim()}
                    >
                        Add Skill
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default SkillProfile;
