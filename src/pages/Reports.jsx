import { useEffect, useState } from 'react';
import { apiErrorMessage, request } from '../api/client.js';
import ReportSummary from '../components/ReportSummary.jsx';
import { today } from '../utils/date.js';

export default function Reports({ token, notify }) {
  const [dailyFilters, setDailyFilters] = useState({ date: today(), class: '', section: '' });
  const [daily, setDaily] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState('');
  const [range, setRange] = useState({ from: '', to: today() });
  const [studentReport, setStudentReport] = useState(null);

  useEffect(() => {
    request('/students', { token })
      .then((data) => setStudents(data.students || data))
      .catch((err) => notify(apiErrorMessage(err), 'error'));
  }, []);

  async function loadDaily() {
    try {
      const params = new URLSearchParams(Object.entries(dailyFilters).filter(([, value]) => value));
      const data = await request(`/attendance/report/daily?${params}`, { token });
      setDaily(data.report || data.dailyReport || data);
    } catch (err) {
      notify(apiErrorMessage(err), 'error');
    }
  }

  async function loadStudentReport() {
    if (!studentId) return notify('Select a student first.', 'error');
    try {
      const params = new URLSearchParams(Object.entries(range).filter(([, value]) => value));
      const data = await request(`/attendance/report/student/${studentId}?${params}`, { token });
      setStudentReport(data.report || data.studentReport || data);
    } catch (err) {
      notify(apiErrorMessage(err), 'error');
    }
  }

  return (
    <section className="reports-grid">
      <article className="data-panel" data-reveal>
        <div className="section-head">
          <div>
            <p className="eyebrow">Daily Report</p>
            <h3>Class Performance</h3>
          </div>
        </div>
        <div className="toolbar compact">
          <input type="date" value={dailyFilters.date} onChange={(event) => setDailyFilters({ ...dailyFilters, date: event.target.value })} />
          <input placeholder="Class" value={dailyFilters.class} onChange={(event) => setDailyFilters({ ...dailyFilters, class: event.target.value })} />
          <input placeholder="Section" value={dailyFilters.section} onChange={(event) => setDailyFilters({ ...dailyFilters, section: event.target.value })} />
          <button className="primary-btn" onClick={loadDaily}>Run</button>
        </div>
        <ReportSummary data={daily} />
      </article>

      <article className="data-panel" data-reveal>
        <div className="section-head">
          <div>
            <p className="eyebrow">Student Report</p>
            <h3>Individual Streak</h3>
          </div>
        </div>
        <div className="toolbar compact">
          <select value={studentId} onChange={(event) => setStudentId(event.target.value)}>
            <option value="">Select student</option>
            {students.map((student) => (
              <option key={student._id || student.id} value={student._id || student.id}>
                {student.name} ({student.rollNumber})
              </option>
            ))}
          </select>
          <input type="date" value={range.from} onChange={(event) => setRange({ ...range, from: event.target.value })} />
          <input type="date" value={range.to} onChange={(event) => setRange({ ...range, to: event.target.value })} />
          <button className="primary-btn" onClick={loadStudentReport}>Run</button>
        </div>
        <ReportSummary data={studentReport} />
      </article>
    </section>
  );
}
