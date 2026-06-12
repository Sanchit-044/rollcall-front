import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Users, XCircle } from 'lucide-react';
import { apiErrorMessage, request } from '../api/client.js';
import StatCard from '../components/StatCard.jsx';

export default function Dashboard({ token }) {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    try {
      const data = await request('/dashboard', { token });
      setDashboard(data.dashboard || data);
      setError('');
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

  const trend = dashboard?.sevenDayTrend || [];
  const max = Math.max(...trend.map((day) => Number(day.present) + Number(day.absent)), 1);

  return (
    <section className="page-grid">
      {error && <div className="alert wide">{error}</div>}
      <div className="hero-panel" data-reveal>
        <div>
          <p className="eyebrow">Today&apos;s Match Sheet</p>
          <h2>Keep the roster moving, one roll call at a time.</h2>
          <p>Live summaries from your backend appear here after login.</p>
        </div>
        <div className="stadium-3d">
          <div className="field"></div>
          <div className="ring ring-one"></div>
          <div className="ring ring-two"></div>
        </div>
      </div>
      <div className="stats-row">
        <StatCard icon={Users} label="Total Students" value={dashboard?.totalStudents ?? 0} accent="blue" />
        <StatCard icon={CheckCircle2} label="Present Today" value={dashboard?.presentToday ?? 0} accent="green" />
        <StatCard icon={XCircle} label="Absent Today" value={dashboard?.absentToday ?? 0} accent="red" />
        <StatCard icon={Activity} label="Today %" value={`${dashboard?.attendancePercentageToday ?? 0}%`} accent="gold" />
      </div>
      <article className="chart-panel" data-reveal>
        <div className="section-head">
          <div>
            <p className="eyebrow">7-Day Trend</p>
            <h3>Attendance Momentum</h3>
          </div>
        </div>
        <div className="bar-chart">
          {trend.length ? (
            trend.map((day) => (
              <div className="bar-column" key={day.date}>
                <div className="bar-stack" title={`${day.percentage}%`}>
                  <span className="present" style={{ height: `${(day.present / max) * 100}%` }}></span>
                  <span className="absent" style={{ height: `${(day.absent / max) * 100}%` }}></span>
                </div>
                <small>{day.date.slice(5)}</small>
              </div>
            ))
          ) : (
            <p className="empty">No trend data yet. Mark attendance to fill the chart.</p>
          )}
        </div>
      </article>
    </section>
  );
}
