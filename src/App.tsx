import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { LessonsList } from './pages/LessonsList';
import { LessonPlayer } from './pages/LessonPlayer';
import { Teacher } from './pages/Teacher';
import { TeacherLogin } from './pages/TeacherLogin';
import { TeacherSignup } from './pages/TeacherSignup';
import { WelcomeHadda } from './pages/WelcomeHadda';
import { WelcomeRania } from './pages/WelcomeRania';
import { isTeacherAuthenticated } from './utils/teacherAuth';
import './styles/index.css';

function ProtectedTeacher() {
  if (!isTeacherAuthenticated()) {
    return <Navigate to="/teacher/login" replace />;
  }
  return <Teacher />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/welcome" element={<WelcomeHadda />} />
        <Route path="/welcome/arabic" element={<WelcomeRania />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/lessons" element={<LessonsList />} />
        <Route path="/lesson/:lessonId" element={<LessonPlayer />} />
        <Route path="/teacher/login" element={<TeacherLogin />} />
        <Route path="/teacher/signup" element={<TeacherSignup />} />
        <Route path="/teacher" element={<ProtectedTeacher />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
