import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, ClipboardCheck, LogOut, Users, XCircle } from 'lucide-react';
import { apiErrorMessage, request } from '../api/client.js';
import StatCard from '../components/StatCard.jsx';
import { toArray } from '../utils/array.js';
import { daysAgo, today } from '../utils/date.js';

export default function StudentPortal({ token, student, notify, onLogout }) {
  const [profile, setProfile] = useState(student);
  const [range, setRange] = useState({ from: daysAgo(30), to: today() });
  const [attendance, setAttendance] = useState(null);
  const [todayStatus, setTodayStatus] = useState(null);
  const [trend, setTrend] = useState([]);
  const [classSummary, setClassSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  async function loadStudentPortal() {
    setLoading(true);
    try {
      const params = new URLSearchParams(Object.entries(range).filter(([, value]) => value));
      const [profileData, attendanceData, todayData, trendData, classData] = await Promise.all([
        request('/student/profile', { token }),
        request(`/student/attendance?${params}`, { token }),
        request('/student/attendance/today', { token }),
        request('/student/attendance/trend', { token }),
        request(`/student/attendance/class-summary?date=${today()}`, { token })
      ]);

      setProfile(profileData.student || profileData.profile || profileData);
      setAttendance(attendanceData.report || attendanceData.attendance || attendanceData);
      setTodayStatus(todayData.status || todayData.attendance || todayData);
      setTrend(toArray(trendData.trend || trendData.sevenDayTrend || trendData.days));
      setClassSummary(classData.summary || classData.classSummary || classData);
    } catch (err) {
      notify(apiErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudentPortal();
  }, []);

  const stats = attendance?.stats || attendance?.summary || attendance || {};
  const present = stats.totalPresentDays ?? stats.present ?? stats.presentCount ?? 0;
  const absent = stats.totalAbsentDays ?? stats.absent ?? stats.absentCount ?? 0;
  const percentage = stats.attendancePercentage ?? stats.percentage ?? 0;
  const records = toArray(attendance?.records || attendance?.history || attendance?.attendance);
  const max = Math.max(...trend.map((day) => Number(day.present) + Number(day.absent)), 1);
  const statusText = typeof todayStatus === 'string'
    ? todayStatus
    : todayStatus?.status || todayStatus?.todayStatus || 'not_marked';

  return (
    <div className="student-shell">
      <header className="student-topbar">
        <div className="brand">
          <div className="brand-ball">ST</div>
          <div>
            <strong>SportTrack</strong>
            <span>Student Portal</span>
          </div>
        </div>
        <button className="logout" onClick={onLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </header>

      <main className="student-content">
        <section className="hero-panel student-hero" data-reveal>
          <div>
            <p className="eyebrow">Student Dashboard</p>
            <h2>{profile?.name || 'Welcome back'}</h2>
            <p>
              Roll {profile?.rollNumber || '-'} - Class {profile?.class || '-'}-{profile?.section || '-'}
              {profile?.teacher?.email ? ` - Teacher ${profile.teacher.email}` : ''}
            </p>
          </div>
          <div className="student-badge">
            <Users size={42} />
            <strong>{percentage}%</strong>
            <span>Attendance</span>
          </div>
        </section>

        <section className="toolbar student-toolbar" data-reveal>
          <label>
            From
            <input type="date" value={range.from} onChange={(event) => setRange({ ...range, from: event.target.value })} />
          </label>
          <label>
            To
            <input type="date" value={range.to} onChange={(event) => setRange({ ...range, to: event.target.value })} />
          </label>
          <button className="primary-btn" onClick={loadStudentPortal} disabled={loading}>
            {loading ? 'Loading...' : 'Refresh Dashboard'}
          </button>
        </section>

        <section className="stats-row">
          <StatCard icon={ClipboardCheck} label="Today" value={statusText.replace('_', ' ')} accent="blue" />
          <StatCard icon={CheckCircle2} label="Present Days" value={present} accent="green" />
          <StatCard icon={XCircle} label="Absent Days" value={absent} accent="red" />
          <StatCard icon={Activity} label="Attendance %" value={`${percentage}%`} accent="gold" />
        </section>

        <section className="reports-grid">
          <article className="chart-panel" data-reveal>
            <div className="section-head">
              <div>
                <p className="eyebrow">Last 7 Days</p>
                <h3>My Attendance Trend</h3>
              </div>
            </div>
            <div className="bar-chart">
              {trend.length ? (
                trend.map((day) => (
                  <div className="bar-column" key={day.date}>
                    <div className="bar-stack" title={`${day.percentage ?? 0}%`}>
                      <span className="present" style={{ height: `${((day.present || 0) / max) * 100}%` }}></span>
                      <span className="absent" style={{ height: `${((day.absent || 0) / max) * 100}%` }}></span>
                    </div>
                    <small>{day.date?.slice?.(5) || '-'}</small>
                  </div>
                ))
              ) : (
                <p className="empty">No trend data yet.</p>
              )}
            </div>
          </article>

          <article className="data-panel" data-reveal>
            <div className="section-head">
              <div>
                <p className="eyebrow">Class Summary</p>
                <h3>Today&apos;s Class Snapshot</h3>
              </div>
            </div>
            <div className="mini-stats">
              <StatCard icon={Users} label="Class Size" value={classSummary?.totalStudents ?? classSummary?.total ?? 0} accent="blue" />
              <StatCard icon={CheckCircle2} label="Present" value={classSummary?.present ?? classSummary?.presentCount ?? 0} accent="green" />
              <StatCard icon={XCircle} label="Absent" value={classSummary?.absent ?? classSummary?.absentCount ?? 0} accent="red" />
            </div>
          </article>
        </section>

        <article className="data-panel" data-reveal>
          <div className="section-head">
            <div>
              <p className="eyebrow">Attendance History</p>
              <h3>My Timeline</h3>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Class</th>
                  <th>Section</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record, index) => (
                  <tr key={record._id || `${record.date}-${index}`}>
                    <td>{record.date?.slice?.(0, 10) || record.attendanceDate || '-'}</td>
                    <td>{record.status || '-'}</td>
                    <td>{record.class || profile?.class || '-'}</td>
                    <td>{record.section || profile?.section || '-'}</td>
                  </tr>
                ))}
                {!records.length && (
                  <tr>
                    <td colSpan="4" className="empty">No attendance records for this range.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>
      </main>
    </div>
  );
}
