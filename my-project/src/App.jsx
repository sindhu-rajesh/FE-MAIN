import React, { useEffect, useRef, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from './redux/slices/authSlice';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import AdminDashboard from '../src/pages/admin/Dashboard';
import QuizManagement from './pages/admin/QuizManagement';
import Results from './pages/admin/Results';
import StudentDashboard from './pages/student/Dashboard';
import QuizAttempt from './pages/student/QuizAttempt';
import ResultView from './pages/student/ResultView';

function App() {
  const dispatch = useDispatch();
  const { user, isLoading, isAuthenticated } = useSelector((state) => state.auth);
  const hasCheckedAuth = useRef(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Check authentication status on app load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !hasCheckedAuth.current) {
      hasCheckedAuth.current = true;
      dispatch(checkAuth()).finally(() => {
        setIsInitialized(true);
      });
    } else {
      setIsInitialized(true);
    }
  }, [dispatch]);

  // Show loading while checking authentication
  if (!isInitialized || (isLoading && !user)) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {isAuthenticated && <Navbar user={user} />}

        <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={
              !isAuthenticated ? (
                <Login />
              ) : user ? (
                <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />
              ) : (
                <LoadingSpinner />
              )
            }
          />
          <Route
            path="/register"
            element={
              !isAuthenticated ? (
                <Register />
              ) : user ? (
                <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />
              ) : (
                <LoadingSpinner />
              )
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/quizzes"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <QuizManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/results"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Results />
              </ProtectedRoute>
            }
          />

          {/* Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/quiz/:id"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <QuizAttempt />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/result/:id"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <ResultView />
              </ProtectedRoute>
            }
          />

          {/* Default Redirect */}
          <Route
            path="/"
            element={
              isAuthenticated && user ? (
                <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Catch-all route */}
          <Route
            path="*"
            element={
              isAuthenticated && user ? (
                <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;