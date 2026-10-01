import React, { useState, useEffect } from "react";
import {
  Button, Card, CardContent, Typography, Grid, Dialog,
  DialogTitle, DialogContent, DialogActions, Box,
  LinearProgress, Paper, Divider, Chip, FormControl,
  InputLabel, Select, MenuItem, Checkbox, ListItemText,
  CircularProgress, Alert, Stack
} from "@mui/material";
import { 
  Timer, Warning, Send, ArrowBack, ArrowForward, CheckCircle, 
  ListAlt, Psychology, Feedback as FeedbackIcon 
} from "@mui/icons-material";
import { useNavigate } from 'react-router-dom';
import apiClient from '../config/api';

const TestArea = () => {
  const navigate = useNavigate();
  
  // State management
  const [step, setStep] = useState('selection'); // selection, loading, test, result
  const [skills, setSkills] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [difficulty, setDifficulty] = useState('medium');
  const [questions, setQuestions] = useState([]);
  const [testId, setTestId] = useState('');
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(1200); // 20 minutes
  const [testStartTime, setTestStartTime] = useState(null);
  const [testStarted, setTestStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openSkillDialog, setOpenSkillDialog] = useState(false);
  const [tempSelectedSkills, setTempSelectedSkills] = useState([]);

  // Fetch user skills on component mount and load saved test
  useEffect(() => {
    fetchUserSkills();
    loadTestFromLocalStorage();
  }, []);

  // Save test state to localStorage whenever it changes
  useEffect(() => {
    if (step === 'test' && testStarted) {
      saveTestToLocalStorage();
    }
  }, [step, testStarted, questions, testId, answers, currentQuestion, timeRemaining, selectedSkills, difficulty]);

  // Timer effect
  useEffect(() => {
    let interval;
    if (testStarted && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleSubmitTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [testStarted, timeRemaining]);

  const fetchUserSkills = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/tests/skills');
      setSkills(response.data.skills || []);
      setError('');
    } catch (err) {
      console.error('Error fetching skills:', err);
      setError('Failed to load skills. Please make sure you have uploaded your resume.');
    } finally {
      setLoading(false);
    }
  };

  const saveTestToLocalStorage = () => {
    const testState = {
      step,
      testId,
      questions,
      answers,
      currentQuestion,
      timeRemaining,
      testStartTime,
      testStarted,
      selectedSkills,
      difficulty,
      savedAt: Date.now()
    };
    localStorage.setItem('ongoingTest', JSON.stringify(testState));
  };

  const loadTestFromLocalStorage = () => {
    try {
      const savedTest = localStorage.getItem('ongoingTest');
      if (savedTest) {
        const testState = JSON.parse(savedTest);
        // Calculate elapsed time since last save
        const elapsed = Math.floor((Date.now() - testState.savedAt) / 1000);
        const newTimeRemaining = Math.max(0, testState.timeRemaining - elapsed);
        
        if (newTimeRemaining > 0 && testState.questions.length > 0) {
          setStep(testState.step);
          setTestId(testState.testId);
          setQuestions(testState.questions);
          setAnswers(testState.answers);
          setCurrentQuestion(testState.currentQuestion);
          setTimeRemaining(newTimeRemaining);
          setTestStartTime(testState.testStartTime);
          setTestStarted(testState.testStarted);
          setSelectedSkills(testState.selectedSkills);
          setDifficulty(testState.difficulty);
        } else {
          // Test expired, clear it
          localStorage.removeItem('ongoingTest');
        }
      }
    } catch (error) {
      console.error('Error loading test from localStorage:', error);
      localStorage.removeItem('ongoingTest');
    }
  };

  const clearTestFromLocalStorage = () => {
    localStorage.removeItem('ongoingTest');
  };

  const handleGenerateTest = async () => {
    if (selectedSkills.length === 0) {
      setError('Please select at least one skill to test');
      return;
    }

    try {
      setLoading(true);
      setStep('loading');
      setError('');

      const response = await apiClient.post('/tests/generate', {
        skills: selectedSkills,
        difficulty: difficulty,
        num_questions: 20
      });

      setTestId(response.data._id);
      setQuestions(response.data.questions || []);
      setAnswers({});
      setCurrentQuestion(0);
      setTimeRemaining(1200); // Reset timer to 20 minutes
      setTestStartTime(Date.now());
      setTestStarted(true);
      setStep('test');
    } catch (err) {
      console.error('Error generating test:', err);
      setError('Failed to generate test. Please try again.');
      setStep('selection');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionIndex, answer) => {
    setAnswers({
      ...answers,
      [questionIndex]: answer
    });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmitTest = async () => {
    setOpenDialog(false);
    setTestStarted(false);
    setLoading(true);
    setStep('loading');

    try {
      // Calculate time taken
      const timeTaken = Math.floor((Date.now() - testStartTime) / 1000);
      
      // Prepare answers array in correct format
      const answersArray = Object.keys(answers).map((index) => ({
        question_index: parseInt(index),
        selected_answer: answers[index]
      }));

      const response = await apiClient.post('/tests/submit', {
        test_id: testId,
        answers: answersArray,
        time_taken: timeTaken
      });

      setTestResult(response.data);
      setStep('result');
      
      // Clear saved test from localStorage after successful submission
      clearTestFromLocalStorage();
    } catch (err) {
      console.error('Error submitting test:', err);
      setError('Failed to submit test. Please try again.');
      setStep('test');
      setTestStarted(true);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const getTimeColor = () => {
    if (timeRemaining < 300) return "error";
    if (timeRemaining < 600) return "warning";
    return "success";
  };

  const handleSkillChange = (event) => {
    const value = event.target.value;
    setSelectedSkills(typeof value === 'string' ? value.split(',') : value);
  };

  const handleOpenSkillDialog = () => {
    setTempSelectedSkills([...selectedSkills]);
    setOpenSkillDialog(true);
  };

  const handleCloseSkillDialog = () => {
    setOpenSkillDialog(false);
  };

  const handleSaveSkills = () => {
    setSelectedSkills([...tempSelectedSkills]);
    setOpenSkillDialog(false);
  };

  const handleToggleSkill = (skill) => {
    const currentIndex = tempSelectedSkills.indexOf(skill);
    const newSelected = [...tempSelectedSkills];
    
    if (currentIndex === -1) {
      newSelected.push(skill);
    } else {
      newSelected.splice(currentIndex, 1);
    }
    
    setTempSelectedSkills(newSelected);
  };

  const handleSelectAll = () => {
    setTempSelectedSkills([...skills]);
  };

  const handleDeselectAll = () => {
    setTempSelectedSkills([]);
  };

  // Render skill selection screen
  if (step === 'selection') {
    return (
      <Box sx={{ p: 4, maxWidth: 1200, mx: 'auto' }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
            <ListAlt sx={{ mr: 1, verticalAlign: 'middle', fontSize: 40 }} />
            Start New Test
          </Typography>
          <Typography variant="body1" color="text.white.secondary">
            Select skills from your profile and configure your personalized AI-generated test
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
            <CircularProgress size={60} />
          </Box>
        ) : skills.length === 0 ? (
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent sx={{ p: 6, textAlign: 'center' }}>
              <Psychology sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                No Skills Found
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Upload your resume to extract skills and start testing your knowledge
              </Typography>
              <Button 
                variant="contained" 
                size="large"
                onClick={() => navigate('/profile')}
                sx={{ borderRadius: 2, px: 4 }}
              >
                Upload Resume
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, mb: 3 }}>
                Configure Your Test
              </Typography>

              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600, color: 'text.primary' }}>
                  Select Skills to Test *
                </Typography>
                <Paper
                  onClick={handleOpenSkillDialog}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    border: '2px solid',
                    borderColor: 'divider',
                    cursor: 'pointer',
                    minHeight: 56,
                    display: 'flex',
                    alignItems: 'center',
                    '&:hover': {
                      borderColor: 'primary.main'
                    }
                  }}
                >
                  {selectedSkills.length === 0 ? (
                    <Typography color="text.secondary">Choose skills from your profile</Typography>
                  ) : (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selectedSkills.map((value) => (
                        <Chip 
                          key={value} 
                          label={value} 
                          size="small"
                          sx={{ 
                            bgcolor: 'primary.light',
                            color: 'primary.dark',
                            fontWeight: 600
                          }}
                        />
                      ))}
                    </Box>
                  )}
                </Paper>
                {selectedSkills.length > 0 && (
                  <Typography variant="caption" color="success.main" sx={{ mt: 1, display: 'block', fontWeight: 600 }}>
                    ✓ {selectedSkills.length} skill{selectedSkills.length > 1 ? 's' : ''} selected
                  </Typography>
                )}

                {/* Skill Selection Modal */}
                <Dialog 
                  open={openSkillDialog} 
                  onClose={handleCloseSkillDialog}
                  maxWidth="sm"
                  fullWidth
                >
                  <DialogTitle>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="h6">Select Skills to Test</Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button 
                          size="small" 
                          variant="outlined"
                          onClick={handleSelectAll}
                          disabled={tempSelectedSkills.length === skills.length}
                        >
                          Select All
                        </Button>
                        <Button 
                          size="small" 
                          variant="outlined"
                          color="error"
                          onClick={handleDeselectAll}
                          disabled={tempSelectedSkills.length === 0}
                        >
                          Deselect All
                        </Button>
                      </Box>
                    </Box>
                  </DialogTitle>
                  <DialogContent sx={{ maxHeight: 400, overflowY: 'auto' }}>
                    <Stack spacing={1} sx={{ mt: 1 }}>
                      {skills.map((skill) => (
                        <Paper
                          key={skill}
                          onClick={() => handleToggleSkill(skill)}
                          sx={{
                            p: 2,
                            cursor: 'pointer',
                            border: '2px solid',
                            borderColor: tempSelectedSkills.indexOf(skill) > -1 ? 'primary.main' : 'divider',
                            bgcolor: tempSelectedSkills.indexOf(skill) > -1 ? 'primary.light' : 'background.paper',
                            transition: 'all 0.2s',
                            '&:hover': {
                              borderColor: 'primary.main'
                            }
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Checkbox 
                              checked={tempSelectedSkills.indexOf(skill) > -1}
                              sx={{ mr: 1 }}
                              onClick={(e) => e.stopPropagation()}
                              onChange={() => handleToggleSkill(skill)}
                            />
                            <Typography
                              variant="body1"
                              sx={{
                                fontWeight: tempSelectedSkills.indexOf(skill) > -1 ? 600 : 400
                              }}
                            >
                              {skill}
                            </Typography>
                          </Box>
                        </Paper>
                      ))}
                    </Stack>
                  </DialogContent>
                  <DialogActions sx={{ p: 2 }}>
                    <Button 
                      onClick={handleCloseSkillDialog}
                      variant="outlined"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleSaveSkills}
                      variant="contained"
                      disabled={tempSelectedSkills.length === 0}
                    >
                      Save ({tempSelectedSkills.length} selected)
                    </Button>
                  </DialogActions>
                </Dialog>
              </Box>

                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600, color: 'text.primary' }}>
                      Difficulty Level *
                    </Typography>
                    <FormControl fullWidth>
                      <Select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        sx={{
                          borderRadius: 2,
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderWidth: 2
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main'
                          }
                        }}
                      >
                        <MenuItem value="easy">
                          <Box>
                            <Typography variant="body1" fontWeight={600}>🟢 Easy</Typography>
                            <Typography variant="caption" color="text.secondary">Basic concepts and fundamentals</Typography>
                          </Box>
                        </MenuItem>
                        <MenuItem value="medium">
                          <Box>
                            <Typography variant="body1" fontWeight={600}>🟡 Medium</Typography>
                            <Typography variant="caption" color="text.secondary">Moderate complexity and applications</Typography>
                          </Box>
                        </MenuItem>
                        <MenuItem value="hard">
                          <Box>
                            <Typography variant="body1" fontWeight={600}>🔴 Hard</Typography>
                            <Typography variant="caption" color="text.secondary">Advanced topics and problem-solving</Typography>
                          </Box>
                        </MenuItem>
                      </Select>
                    </FormControl>
                  </Box>

                  <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    onClick={handleGenerateTest}
                    disabled={selectedSkills.length === 0 || loading}
                    startIcon={<Psychology />}
                    sx={{
                      borderRadius: 2,
                      py: 1.5,
                      fontSize: '1rem',
                      fontWeight: 700,
                      textTransform: 'none',
                      boxShadow: 3,
                      background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                      '&:hover': {
                        boxShadow: 6,
                        transform: 'translateY(-2px)',
                        transition: 'all 0.3s'
                      },
                      '&:disabled': {
                        background: 'grey.300',
                        color: 'grey.600'
                      }
                    }}
                  >
                    Generate Test with AI
                  </Button>
                </CardContent>
              </Card>
        )}
      </Box>
    );
  }

  // Render loading screen
  if (step === 'loading') {
    return (
      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <CircularProgress size={60} sx={{ mb: 3 }} />
        <Typography variant="h5" gutterBottom>
          <Psychology sx={{ mr: 1, verticalAlign: 'middle' }} />
          AI is Generating Your Test...
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Creating personalized questions based on your skills
        </Typography>
      </Box>
    );
  }

  // Render test screen
  if (step === 'test' && questions.length > 0) {
    const currentQ = questions[currentQuestion];
    const answeredCount = Object.keys(answers).length;
    const progress = (answeredCount / questions.length) * 100;

    return (
      <Box sx={{ p: 3 }}>
        {/* Header with timer and progress */}
        <Paper sx={{ p: 2, mb: 3, bgcolor: 'background.default' }}>
          <Grid container alignItems="center" spacing={2}>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Timer sx={{ mr: 1, color: getTimeColor() + '.main' }} />
                <Typography variant="h6" color={getTimeColor() + '.main'}>
                  {formatTime(timeRemaining)}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" align="center">
                Question {currentQuestion + 1} of {questions.length}
              </Typography>
              <LinearProgress variant="determinate" value={((currentQuestion + 1) / questions.length) * 100} />
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" align="right">
                Answered: {answeredCount}/{questions.length}
              </Typography>
              <LinearProgress variant="determinate" value={progress} color="success" />
            </Grid>
          </Grid>
        </Paper>

        {/* Question card */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Chip label={currentQ.skill} color="primary" size="small" />
              <Chip
                label={answers[currentQuestion] ? "Answered" : "Not Answered"}
                color={answers[currentQuestion] ? "success" : "default"}
                size="small"
                icon={answers[currentQuestion] ? <CheckCircle /> : undefined}
              />
            </Box>

            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              {currentQ.question}
            </Typography>

            <Stack spacing={2}>
              {currentQ.options.map((option, index) => (
                <Paper
                  key={index}
                  sx={{
                    p: 2,
                    cursor: 'pointer',
                    border: '2px solid',
                    borderColor: answers[currentQuestion] === option ? 'primary.main' : 'divider',
                    bgcolor: '#ffffff',
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: 'primary.main',
                      transform: 'translateX(4px)'
                    }
                  }}
                  onClick={() => handleAnswerSelect(currentQuestion, option)}
                >
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: answers[currentQuestion] === option ? 600 : 400,
                      color: answers[currentQuestion] === option ? 'primary.main' : 'text.primary'
                    }}
                  >
                    {option}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          </CardContent>
        </Card>

        {/* Navigation buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            sx={{ minWidth: 120 }}
          >
            Previous
          </Button>
          {currentQuestion === questions.length - 1 ? (
            <Button
              variant="contained"
              color="success"
              startIcon={<Send />}
              onClick={() => setOpenDialog(true)}
              sx={{ minWidth: 120 }}
            >
              Submit Test
            </Button>
          ) : (
            <Button
              variant="contained"
              endIcon={<ArrowForward />}
              onClick={handleNext}
              sx={{ minWidth: 120 }}
            >
              Next
            </Button>
          )}
        </Box>

        {/* Submit confirmation dialog */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle>
            <Warning sx={{ verticalAlign: 'middle', mr: 1, color: 'warning.main' }} />
            Submit Test?
          </DialogTitle>
          <DialogContent>
            <Typography>
              You have answered {answeredCount} out of {questions.length} questions.
            </Typography>
            {answeredCount < questions.length && (
              <Typography color="warning.main" sx={{ mt: 1 }}>
                {questions.length - answeredCount} questions are unanswered and will be marked as incorrect.
              </Typography>
            )}
            <Typography sx={{ mt: 2 }}>
              Are you sure you want to submit?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button onClick={handleSubmitTest} variant="contained" color="success">
              Submit
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }

  // Render result screen
  if (step === 'result' && testResult) {
    return (
      <Box sx={{ p: 3 }}>
        <Card sx={{ maxWidth: '100%' }}>
          <CardContent>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
                Test Completed!
              </Typography>
              <Typography variant="h2" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                {testResult.percentage.toFixed(1)}%
              </Typography>
              <Chip
                label={`Grade: ${testResult.grade}`}
                color="success"
                size="large"
                sx={{ fontSize: '1.2rem', fontWeight: 600, px: 2, py: 3 }}
              />
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                AI Feedback
              </Typography>
              <Paper sx={{ p: 3, bgcolor: 'background.default' }}>
                <Typography variant="body1" sx={{ lineHeight: 1.8 }}>
                  {testResult.feedback}
                </Typography>
              </Paper>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'success.main' }}>
                Strengths
              </Typography>
              <Paper sx={{ p: 3, bgcolor: 'success.light' }}>
                {testResult.strengths.map((strength, index) => (
                  <Typography key={index} variant="body1" sx={{ mb: 1.5, lineHeight: 1.8 }}>
                    • {strength}
                  </Typography>
                ))}
              </Paper>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'warning.main' }}>
                Areas to Improve
              </Typography>
              <Paper sx={{ p: 3, bgcolor: 'warning.light' }}>
                {testResult.improvements.map((improvement, index) => (
                  <Typography key={index} variant="body1" sx={{ mb: 1.5, lineHeight: 1.8 }}>
                    • {improvement}
                  </Typography>
                ))}
              </Paper>
            </Box>

            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/feedback-history')}
                sx={{ minWidth: 150, maxWidth: 200 }}
              >
                View History
              </Button>
              <Button
                variant="contained"
                onClick={() => {
                  setStep('selection');
                  setSelectedSkills([]);
                  setDifficulty('medium');
                  setQuestions([]);
                  setAnswers({});
                  setTestResult(null);
                }}
                sx={{ minWidth: 150, maxWidth: 200 }}
              >
                Take Another Test
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return null;
};

export default TestArea;
