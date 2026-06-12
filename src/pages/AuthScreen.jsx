import { lazy, Suspense, useState } from 'react';
import { Activity, CheckCircle2, Medal, ShieldCheck } from 'lucide-react';
import { apiErrorMessage, request } from '../api/client.js';

const AuthArenaScene = lazy(() => import('../components/auth/AuthArenaScene.jsx'));

export default function AuthScreen({ onAuth, onBack }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('teacher');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    rollNumber: '',
    class: '',
    section: '',
    teacherEmail: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function switchRole(nextRole) {
    setRole(nextRole);
    setMode('login');
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const path = `/auth/${role}/${mode}`;
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : role === 'teacher'
          ? { name: form.name, email: form.email, password: form.password }
          : {
              rollNumber: form.rollNumber,
              class: form.class,
              section: form.section,
              teacherEmail: form.teacherEmail,
              email: form.email,
              password: form.password
            };
      const data = await request(path, { method: 'POST', body: payload });
      onAuth(data.token, data[role] || data.user || data, role);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-hero" data-reveal>
        <div className="auth-copy">
          <p className="eyebrow">Sportrack</p>
          <h1>Attendance that feels alive, clear, and game ready.</h1>
          <p>
            Teachers manage rosters, mark daily presence, and run reports. Students get a focused
            portal for their own profile, stats, and attendance history.
          </p>
          <div className="auth-highlights" aria-label="Platform highlights">
            <span>
              <CheckCircle2 size={18} />
              Live roll call
            </span>
            <span>
              <Activity size={18} />
              7-day trends
            </span>
            <span>
              <ShieldCheck size={18} />
              Role-based portals
            </span>
          </div>
        </div>

        <div className="auth-visual-wrap">
          <Suspense fallback={<div className="auth-arena-scene auth-arena-fallback" />}>
            <AuthArenaScene />
          </Suspense>
          <div className="floating-card attendance-card">
            <span>Today</span>
            <strong>97%</strong>
            <small>team attendance</small>
          </div>
          <div className="floating-card roster-card">
            <span>Roster</span>
            <strong>128</strong>
            <small>students active</small>
          </div>
        </div>
      </section>

      <form className="auth-card" onSubmit={submit} data-reveal>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <Medal className="form-medal" size={34} />
          {onBack && (
            <button type="button" onClick={onBack} style={{ background: 'transparent', color: 'var(--grey)', border: 'none', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
              ← Back to Landing
            </button>
          )}
        </div>
        <div className="role-tabs">
          <button type="button" className={role === 'teacher' ? 'selected' : ''} onClick={() => switchRole('teacher')}>
            Teacher
          </button>
          <button type="button" className={role === 'student' ? 'selected' : ''} onClick={() => switchRole('student')}>
            Student
          </button>
        </div>
        <h2>
          {mode === 'login'
            ? `${role === 'teacher' ? 'Teacher' : 'Student'} Login`
            : role === 'teacher'
              ? 'Create Teacher Account'
              : 'Student Self Registration'}
        </h2>
        <p>
          {role === 'teacher'
            ? 'Teachers can create rosters, mark attendance, and run reports.'
            : 'Students register against an existing teacher-created record, then view their own dashboard.'}
        </p>

        {mode === 'register' && role === 'teacher' && (
          <label>
            Name
            <input
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Jane Coach"
            />
          </label>
        )}
        {mode === 'register' && role === 'student' && (
          <>
            <label>
              Roll Number
              <input
                required
                value={form.rollNumber}
                onChange={(event) => setForm({ ...form, rollNumber: event.target.value })}
                placeholder="101"
              />
            </label>
            <div className="split-fields">
              <label>
                Class
                <input
                  required
                  value={form.class}
                  onChange={(event) => setForm({ ...form, class: event.target.value })}
                  placeholder="10"
                />
              </label>
              <label>
                Section
                <input
                  required
                  value={form.section}
                  onChange={(event) => setForm({ ...form, section: event.target.value })}
                  placeholder="A"
                />
              </label>
            </div>
            <label>
              Teacher Email
              <input
                required
                type="email"
                value={form.teacherEmail}
                onChange={(event) => setForm({ ...form, teacherEmail: event.target.value })}
                placeholder="teacher@school.com"
              />
            </label>
          </>
        )}
        <label>
          Email
          <input
            required
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="jane@school.com"
          />
        </label>
        <label>
          Password
          <input
            required
            minLength={6}
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder="secret123"
          />
        </label>
        {error && <div className="alert">{error}</div>}
        <button className="primary-btn" disabled={loading}>
          {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
        </button>
        <button className="link-btn" type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login'
            ? role === 'teacher'
              ? 'Need a teacher account? Register'
              : 'First student login? Register'
            : 'Already registered? Login'}
        </button>
      </form>
    </main>
  );
}
