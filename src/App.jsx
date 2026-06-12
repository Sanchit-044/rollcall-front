import { useEffect, useMemo, useState } from 'react';
import { request } from './api/client.js';
import { getStoredJson } from './utils/storage.js';
import { useScrollReveal } from './hooks/useScrollReveal.js';
import Toast from './components/Toast.jsx';
import Shell from './layouts/Shell.jsx';
import Landing from './pages/Landing.jsx';
import AuthScreen from './pages/AuthScreen.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Students from './pages/Students.jsx';
import Attendance from './pages/Attendance.jsx';
import Reports from './pages/Reports.jsx';
import StudentPortal from './pages/StudentPortal.jsx';

export default function App() {
  useScrollReveal();
  const [token, setToken] = useState(() => localStorage.getItem('attendance_token'));
  const [role, setRole] = useState(() => localStorage.getItem('attendance_role') || 'teacher');
  const [teacher, setTeacher] = useState(() => getStoredJson('attendance_teacher'));
  const [student, setStudent] = useState(() => getStoredJson('attendance_student'));
  const [route, setRoute] = useState('dashboard');
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [showLanding, setShowLanding] = useState(true);

  const notify = (message, type = 'success') => setToast({ message, type });

  function logout() {
    setToken(null);
    setTeacher(null);
    setStudent(null);
    setRole('teacher');
    setShowLanding(true);
    localStorage.removeItem('attendance_token');
    localStorage.removeItem('attendance_role');
    localStorage.removeItem('attendance_teacher');
    localStorage.removeItem('attendance_student');
  }

  useEffect(() => {
    if (!token) return;
    request(`/auth/${role}/me`, { token })
      .then((data) => {
        const nextUser = data[role] || data.user || data;
        if (role === 'teacher') {
          setTeacher(nextUser);
          localStorage.setItem('attendance_teacher', JSON.stringify(nextUser));
        } else {
          setStudent(nextUser);
          localStorage.setItem('attendance_student', JSON.stringify(nextUser));
        }
      })
      .catch(() => logout());
  }, [token, role]);

  function login(nextToken, nextUser, nextRole) {
    setToken(nextToken);
    setRole(nextRole);
    setShowLanding(false);
    localStorage.setItem('attendance_token', nextToken);
    localStorage.setItem('attendance_role', nextRole);
    if (nextRole === 'teacher') {
      setTeacher(nextUser);
      setStudent(null);
      localStorage.setItem('attendance_teacher', JSON.stringify(nextUser || {}));
      localStorage.removeItem('attendance_student');
    } else {
      setStudent(nextUser);
      setTeacher(null);
      localStorage.setItem('attendance_student', JSON.stringify(nextUser || {}));
      localStorage.removeItem('attendance_teacher');
    }
  }

  const page = useMemo(() => {
    if (route === 'students') return <Students token={token} notify={notify} />;
    if (route === 'attendance') return <Attendance token={token} notify={notify} />;
    if (route === 'reports') return <Reports token={token} notify={notify} />;
    return <Dashboard token={token} />;
  }, [route, token]);

  if (!token) {
    if (showLanding) {
      return (
        <>
          <Landing onGetStarted={() => setShowLanding(false)} />
          <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
        </>
      );
    }
    return (
      <>
        <AuthScreen onAuth={login} onBack={() => setShowLanding(true)} />
        <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
      </>
    );
  }

  if (role === 'student') {
    return (
      <>
        <StudentPortal token={token} student={student} notify={notify} onLogout={logout} />
        <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
      </>
    );
  }

  return (
    <>
      <Shell teacher={teacher} onLogout={logout} route={route} setRoute={setRoute}>
        {page}
      </Shell>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
    </>
  );
}
