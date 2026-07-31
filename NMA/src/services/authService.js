import api from './api';

/**
 * Registers a new student.
 * @param {string} name 
 * @param {string} email 
 * @param {string} password 
 * @param {string} phone 
 * @param {string} courseName 
 * @param {string} trainerName 
 * @returns {Promise<object>} response data
 */
export const register = async (name, email, password, phone, courseName, trainerName) => {
  const response = await api.post('/api/students/register', {
    name,
    email,
    password,
    phone,
    course_name: courseName,
    trainer_name: trainerName,
  });
  return response.data;
};

/**
 * Logs in an existing student.
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<object>} response data with JWT token and student details
 */
export const login = async (email, password) => {
  const response = await api.post('/api/students/login', {
    email,
    password,
  });
  return response.data;
};

/**
 * Requests a password reset OTP for a student.
 * @param {string} email 
 * @returns {Promise<object>} response data with passcode info and debugOtp
 */
export const requestResetOtp = async (email) => {
  const response = await api.post('/api/students/forgot-password/request', { email });
  return response.data;
};

/**
 * Verifies the OTP and resets the student password.
 * @param {string} email 
 * @param {string} otp 
 * @param {string} password 
 * @returns {Promise<object>} response data
 */
export const verifyAndResetPassword = async (email, otp, password) => {
  const response = await api.post('/api/students/forgot-password/verify', {
    email,
    otp,
    password,
  });
  return response.data;
};
