import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import StudentLayout from './layouts/StudentLayout';
import StudentSettings from './pages/student/Settings';
import StudentDashboard from './pages/student/Dashboard';
import ExamIntro from './pages/student/ExamIntro';
import ExamSession from './pages/student/ExamSession';
import TeacherLayout from './layouts/TeacherLayout';
import TeacherDashboard from './pages/teacher/Dashboard';
import StudentReport from './pages/teacher/Report';
import { AuthProvider, useAuth } from './context/AuthContext';
import type { UserRole } from './types';

// Protected Route Wrapper
const ProtectedRoute = ({ children, role }: { children: React.ReactNode; role?: UserRole }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (role && user?.role !== role) {
    return <Navigate to={user?.role === 'student' ? '/student/dashboard' : '/teacher/dashboard'} replace />;
  }

  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />

      {/* Student Routes */}
      <Route path="/student" element={
        <ProtectedRoute role="student">
          <StudentLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="settings" element={<StudentSettings />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="/student/exam/:examId/intro" element={
        <ProtectedRoute role="student">
          <ExamIntro />
        </ProtectedRoute>
      } />

      <Route path="/student/exam/:examId/session" element={
        <ProtectedRoute role="student">
          <ExamSession />
        </ProtectedRoute>
      } />

      {/* Teacher Routes */}
      <Route path="/teacher" element={
        <ProtectedRoute role="teacher">
          <TeacherLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<TeacherDashboard />} />
        <Route path="report/:attemptId" element={<StudentReport />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
