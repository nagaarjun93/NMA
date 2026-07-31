import api from './api';

/**
 * Fetches the list of exam categories.
 * @returns {Promise<Array>} list of categories
 */
export const getCategories = async () => {
  const response = await api.get('/api/categories');
  return response.data;
};

/**
 * Fetches the list of exam topics.
 * @returns {Promise<Array>} list of distinct topics
 */
export const getTopics = async () => {
  const response = await api.get('/api/topics');
  return response.data;
};

/**
 * Fetches the list of exam categories with details (question count, duration).
 * @returns {Promise<Array>} list of category detailed objects
 */
export const getCategoriesDetails = async () => {
  const response = await api.get('/api/categories/details');
  return response.data;
};

/**
 * Fetches the questions for a specific category, topic, or weekly test.
 * @param {string} category 
 * @param {string} topic
 * @param {number|string} weeklyTestId
 * @returns {Promise<Array>} list of questions without correct_answers
 */
export const getQuestions = async (category, topic, weeklyTestId = null) => {
  const params = {};
  if (category) params.category = category;
  if (topic) params.topic = topic;
  if (weeklyTestId) params.weekly_test_id = weeklyTestId;

  const response = await api.get('/api/exam', { params });
  return response.data;
};

/**
 * Submits the completed exam answers.
 * @param {object} resultPayload - Contains student answers (e.g. { category, topic, answers, time_taken })
 * @returns {Promise<object>} response with score, total, etc.
 */
export const submitResult = async (resultPayload) => {
  const response = await api.post('/api/results', resultPayload);
  return response.data;
};

/**
 * Fetches the leaderboard.
 * @returns {Promise<Array>} top students by score
 */
export const getLeaderboard = async () => {
  const response = await api.get('/api/leaderboard');
  return response.data;
};

/**
 * Fetches the currently active weekly test and completion details for the student.
 * @returns {Promise<object>} active weekly test details
 */
export const getActiveWeeklyTest = async () => {
  const response = await api.get('/api/student/weekly/active');
  return response.data;
};

/**
 * Fetches non-active (archived/completed) weekly tests that the logged-in student has completed.
 * @returns {Promise<Array>} list of completed past test objects with score summaries
 */
export const getWeeklyTestHistory = async () => {
  const response = await api.get('/api/student/weekly/history');
  return response.data;
};

/**
 * Checks if logged-in student has Mock Test access enabled and attempt status.
 * @returns {Promise<object>} { access_enabled, has_attempted }
 */
export const checkStudentMockAccess = async () => {
  const response = await api.get('/api/student/mock/access');
  return response.data;
};

/**
 * Fetches Mock Test questions and duration settings for student attempt.
 * @returns {Promise<object>} { questions, settings }
 */
export const getMockExamData = async () => {
  const response = await api.get('/api/student/mock/exam');
  return response.data;
};

/**
 * Submits student Mock Test attempt answers.
 * @param {object} payload - { answers, time_taken }
 * @returns {Promise<object>} MockResult object
 */
export const submitMockExam = async (payload) => {
  const response = await api.post('/api/student/mock/submit', payload);
  return response.data;
};

/**
 * Fetches completed Mock Test result for logged-in student.
 * @returns {Promise<object>} MockResult object
 */
export const getMockResult = async () => {
  const response = await api.get('/api/student/mock/result');
  return response.data;
};
