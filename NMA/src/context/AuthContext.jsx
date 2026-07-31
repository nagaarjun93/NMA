import React, { createContext, useContext, useState, useEffect } from 'react';
import { setAuthToken, clearAuthToken } from '../services/api';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Only restore session state if a JWT token is present in storage.
  const savedToken = localStorage.getItem('token');
  const savedAdmin = localStorage.getItem('admin');
  const savedStudent = localStorage.getItem('student');

  const [student, setStudent] = useState(() => {
    if (!savedToken) { localStorage.removeItem('student'); return null; }
    try { return savedStudent ? JSON.parse(savedStudent) : null; }
    catch (e) { return null; }
  });

  const [admin, setAdmin] = useState(() => {
    if (!savedToken) { localStorage.removeItem('admin'); return null; }
    try { return savedAdmin ? JSON.parse(savedAdmin) : null; }
    catch (e) { return null; }
  });

  const [token, setToken] = useState(() => savedToken || null);

  // isValidating: true while we're verifying a stored token against the backend.
  // Protected routes must wait for this to be false before rendering.
  const [isValidating, setIsValidating] = useState(!!savedToken);

  useEffect(() => {
    if (!savedToken) {
      setIsValidating(false);
      return;
    }

    // Set the token on the axios instance before the validation call
    setAuthToken(savedToken);

    // Pick an authenticated endpoint based on the stored role.
    // These endpoints require a valid JWT signed by the current running backend.
    // If the backend restarted (new signing key), or the token expired, we get 401.
    const validationEndpoint = savedAdmin
      ? '/api/admin/questions'     // Requires ROLE_ADMIN
      : '/api/student/weekly/active'; // Requires ROLE_STUDENT

    api.get(validationEndpoint)
      .then(() => {
        // Token is valid — keep session as-is
        setIsValidating(false);
      })
      .catch((err) => {
        if (err.response && err.response.status === 401) {
          // Token is invalid/expired/signed with old key — clear everything
          setStudent(null);
          setAdmin(null);
          setToken(null);
          clearAuthToken();
          // localStorage already cleared by the 401 interceptor in api.js
        }
        // On any other error (network/500), still unblock the UI
        setIsValidating(false);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  const loginStudent = (studentData, jwtToken) => {
    setStudent(studentData);
    setAdmin(null);
    setToken(jwtToken);
    setAuthToken(jwtToken);
    localStorage.setItem('student', JSON.stringify(studentData));
    localStorage.removeItem('admin');
  };

  const loginAdmin = (jwtToken) => {
    const adminData = { loggedIn: true };
    setAdmin(adminData);
    setStudent(null);
    setToken(jwtToken);
    setAuthToken(jwtToken);
    localStorage.setItem('admin', JSON.stringify(adminData));
    localStorage.removeItem('student');
  };

  const logoutStudent = () => {
    setStudent(null);
    setToken(null);
    clearAuthToken();
    localStorage.removeItem('student');
  };

  const logoutAdmin = () => {
    setAdmin(null);
    setToken(null);
    clearAuthToken();
    localStorage.removeItem('admin');
  };

  const logout = () => {
    setStudent(null);
    setAdmin(null);
    setToken(null);
    clearAuthToken();
    localStorage.removeItem('student');
    localStorage.removeItem('admin');
  };

  const value = {
    student,
    admin,
    token,
    isValidating,
    loginStudent,
    loginAdmin,
    logoutStudent,
    logoutAdmin,
    logout,
    isStudent: !!student,
    isAdmin: !!admin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
