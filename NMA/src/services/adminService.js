import api from './api';

/**
 * Logs in the administrator.
 * @param {string} username 
 * @param {string} password 
 * @returns {Promise<object>} response data containing the JWT token
 */
export const loginAdmin = async (username, password) => {
  const response = await api.post('/api/admin/login', { username, password });
  return response.data;
};

/**
 * Fetches all questions, optionally filtered by search text, category, or topic.
 * @param {string} search 
 * @param {string} category 
 * @param {string} topic
 * @returns {Promise<Array>} list of questions (including correct_answer)
 */
export const getQuestions = async (search = '', category = '', topic = '') => {
  const response = await api.get('/api/admin/questions', {
    params: { search, category, topic },
  });
  return response.data;
};

/**
 * Uploads a supporting file (doc, pdf, image, etc.) attached to a question.
 * @param {File} file 
 * @returns {Promise<object>} response containing file_path
 */
export const uploadQuestionFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/api/admin/questions/upload-file', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Uploads and parses a question document file (PDF, DOC, DOCX, Image, TXT)
 * and extracts all questions into the database.
 * @param {File} file 
 * @param {string} category 
 * @param {string} topic 
 * @returns {Promise<object>} response with message and question count
 */
export const uploadQuestionDocumentFile = async (file, category, topic) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('category', category);
  formData.append('topic', topic);

  const response = await api.post('/api/admin/questions/upload-document', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Adds a new question.
 * @param {object} questionData — includes question_text, option_a..d, correct_answer, category, topic, file_path
 * @returns {Promise<object>} response data
 */
export const addQuestion = async (questionData) => {
  const response = await api.post('/api/admin/questions', questionData);
  return response.data;
};

/**
 * Fetches a single question by its ID.
 * @param {string|number} id 
 * @returns {Promise<object>} question details
 */
export const getQuestionById = async (id) => {
  const response = await api.get(`/api/admin/questions/${id}`);
  return response.data;
};

/**
 * Updates an existing question by its ID.
 * @param {string|number} id 
 * @param {object} questionData 
 * @returns {Promise<object>} response data
 */
export const updateQuestion = async (id, questionData) => {
  const response = await api.put(`/api/admin/questions/${id}`, questionData);
  return response.data;
};

/**
 * Deletes a question by its ID.
 * @param {string|number} id 
 * @returns {Promise<object>} response data
 */
export const deleteQuestion = async (id) => {
  const response = await api.delete(`/api/admin/questions/${id}`);
  return response.data;
};

/**
 * Uploads a CSV file for bulk question import.
 * @param {File} file 
 * @param {number|null} durationMinutes — optional test duration to set for all categories in the CSV
 * @returns {Promise<object>} response data
 */
export const uploadCSV = async (file, durationMinutes = null, weeklyTestId = null) => {
  const formData = new FormData();
  formData.append('file', file);
  const params = {};
  if (durationMinutes && durationMinutes > 0) {
    params.duration_minutes = durationMinutes;
  }
  if (weeklyTestId && weeklyTestId > 0) {
    params.weekly_test_id = weeklyTestId;
  }
  const response = await api.post('/api/admin/questions/upload-csv', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    params,
  });
  return response.data;
};

/**
 * Parses an uploaded question document file (PDF, DOC, DOCX, CSV) into a preview of extracted questions.
 * @param {File} file 
 * @param {string} category 
 * @param {string} topic 
 * @returns {Promise<object>} parse result with preview questions and validation metrics
 */
export const parseQuestionFile = async (file, category, topic) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('category', category);
  formData.append('topic', topic);

  const response = await api.post('/api/admin/questions/parse-file', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Persists a list of approved bulk questions into the database.
 * @param {Array<object>} questions 
 * @returns {Promise<object>} response with save count message
 */
export const saveBulkQuestions = async (questions) => {
  const response = await api.post('/api/admin/questions/save-bulk', questions);
  return response.data;
};

/**
 * Fetches all student exam results.
 * @returns {Promise<Array>} list of results with student info
 */
export const getResults = async () => {
  const response = await api.get('/api/admin/results');
  return response.data;
};

/**
 * Fetches registered students who have not attempted the specified or current active weekly test.
 * @param {number|string|null} weeklyTestId 
 * @returns {Promise<Array>} list of non-attempted student objects
 */
export const getNotAttemptedStudents = async (weeklyTestId = null) => {
  const params = {};
  if (weeklyTestId && weeklyTestId > 0) {
    params.weekly_test_id = weeklyTestId;
  }
  const response = await api.get('/api/admin/results/not-attempted', { params });
  return response.data;
};

/**
 * Updates or toggles the marked status for a student result attempt.
 * @param {string|number} id - result ID
 * @param {boolean} marked - marked state boolean
 * @returns {Promise<object>} response object with updated marked state
 */
export const toggleResultMarked = async (id, marked) => {
  const response = await api.put(`/api/admin/results/${id}/mark`, { marked });
  return response.data;
};

/**
 * Fetches detailed result with question-by-question analysis.
 * @param {string|number} id - result ID
 * @returns {Promise<object>} result details with question analysis
 */
export const getResultDetails = async (id) => {
  const response = await api.get(`/api/admin/results/${id}/details`);
  return response.data;
};

/**
 * Fetches all registered students.
 * @returns {Promise<Array>} list of students
 */
export const getStudents = async () => {
  const response = await api.get('/api/admin/students');
  return response.data;
};

/**
 * Fetches registered students using pagination, status filters, and search keywords.
 * @param {string} search 
 * @param {string} status 
 * @param {number} page 
 * @param {number} size 
 * @returns {Promise<object>} paginated student summaries list and page counts
 */
export const getStudentsManagement = async (search = '', status = '', page = 0, size = 10) => {
  const response = await api.get('/api/admin/students/management', {
    params: { search, status, page, size },
  });
  return response.data;
};

/**
 * Fetches all performance and attempts details for a single student profile.
 * @param {number|string} id 
 * @returns {Promise<object>} student statistics dashboard details data
 */
export const getStudentDetails = async (id) => {
  const response = await api.get(`/api/admin/students/${id}/details`);
  return response.data;
};

/**
 * Updates the student's status (ACTIVE, BLOCKED).
 * @param {number|string} id 
 * @param {string} status 
 * @returns {Promise<object>} response details
 */
export const updateStudentStatus = async (id, status) => {
  const response = await api.put(`/api/admin/students/${id}/status`, { status });
  return response.data;
};

/**
 * Updates the student's assigned time slot group.
 * @param {number|string} id 
 * @param {string} timeSlot 
 * @returns {Promise<object>} response details
 */
export const updateStudentSlot = async (id, timeSlot) => {
  const response = await api.put(`/api/admin/students/${id}/slot`, { time_slot: timeSlot });
  return response.data;
};


/**
 * Fetches all weekly tests logs.
 * @returns {Promise<Array>} list of weekly tests
 */
export const getWeeklyTests = async () => {
  const response = await api.get('/api/admin/weekly');
  return response.data;
};

/**
 * Publishes a new weekly test.
 * @param {object} testData 
 * @returns {Promise<object>} response details
 */
export const publishWeeklyTest = async (testData) => {
  const response = await api.post('/api/admin/weekly', testData);
  return response.data;
};

/**
 * Updates an existing weekly test.
 * @param {number|string} id 
 * @param {object} testData 
 * @returns {Promise<object>} response details
 */
export const updateWeeklyTest = async (id, testData) => {
  const response = await api.put(`/api/admin/weekly/${id}`, testData);
  return response.data;
};

/**
 * Deletes a weekly test.
 * @param {number|string} id 
 * @returns {Promise<object>} response details
 */
export const deleteWeeklyTest = async (id) => {
  const response = await api.delete(`/api/admin/weekly/${id}`);
  return response.data;
};

/**
 * Uploads a question file specifically for a weekly test.
 * @param {number|string} id 
 * @param {File} file 
 * @returns {Promise<object>} response details
 */
export const uploadWeeklyTestQuestions = async (id, file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post(`/api/admin/weekly/${id}/questions`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Uploads a CSV file containing Mock Test questions.
 * @param {File} file 
 * @returns {Promise<object>} response object with success message and count
 */
export const uploadMockCSV = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/api/admin/mock/questions/upload-csv', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Fetches all Mock Test questions.
 * @returns {Promise<Array>} list of mock questions
 */
export const getMockQuestions = async () => {
  const response = await api.get('/api/admin/mock/questions');
  return response.data;
};

/**
 * Updates a Mock Test question by ID.
 * @param {number|string} id 
 * @param {object} questionData 
 * @returns {Promise<object>} updated question
 */
export const updateMockQuestion = async (id, questionData) => {
  const response = await api.put(`/api/admin/mock/questions/${id}`, questionData);
  return response.data;
};

/**
 * Deletes a Mock Test question by ID.
 * @param {number|string} id 
 * @returns {Promise<object>} response message
 */
export const deleteMockQuestion = async (id) => {
  const response = await api.delete(`/api/admin/mock/questions/${id}`);
  return response.data;
};

/**
 * Fetches Mock Test settings (Passing Marks & Test Duration).
 * @returns {Promise<object>} mock settings object
 */
export const getMockSettings = async () => {
  const response = await api.get('/api/admin/mock/settings');
  return response.data;
};

/**
 * Updates Mock Test settings (Passing Marks & Test Duration).
 * @param {object} settings - { passing_marks, duration_minutes }
 * @returns {Promise<object>} saved settings
 */
export const updateMockSettings = async (settings) => {
  const response = await api.post('/api/admin/mock/settings', settings);
  return response.data;
};

/**
 * Updates Mock Test access for selected student IDs.
 * @param {Array<number>} studentIds 
 * @param {boolean} accessEnabled 
 * @returns {Promise<object>} response details
 */
export const updateStudentMockAccess = async (studentIds, accessEnabled = true) => {
  const response = await api.post('/api/admin/mock/access', {
    student_ids: studentIds,
    access_enabled: accessEnabled,
  });
  return response.data;
};

/**
 * Fetches Mock Test access status map for all students.
 * @returns {Promise<object>} map of studentId -> boolean
 */
export const getStudentMockAccess = async () => {
  const response = await api.get('/api/admin/mock/access');
  return response.data;
};

