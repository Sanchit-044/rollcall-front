import { useEffect, useState } from 'react';
import { CalendarDays, ClipboardCheck } from 'lucide-react';
import { apiErrorMessage, request } from '../api/client.js';
import { today } from '../utils/date.js';

export default function Attendance({ token, notify }) {
  const [date, setDate] = useState(today());
  const [className, setClassName] = useState('');
  const [section, setSection] = useState('');
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState(null);
  const [records, setRecords] = useState({});

  async function loadRoster() {
    try {
      const params = new URLSearchParams(Object.entries({ class: className, section }).filter(([, value]) => value));
      const data = await request(`/students?${params}`, { token });
      const list = data.students || data;
      setStudents(list);

      const attendanceParams = new URLSearchParams(Object.entries({ date, class: className, section }).filter(([, value]) => value));
      const attendanceData = await request(`/attendance?${attendanceParams}`, { token });
      const entry = attendanceData.attendance || attendanceData[0] || attendanceData;
      const existingRecords = Array.isArray(entry?.records) ? entry.records : [];
      setAttendance(entry?._id || entry?.id ? entry : null);
      setRecords(
        Object.fromEntries(
          list.map((student) => {
            const existing = existingRecords.find((record) => (record.student?._id || record.student || record.studentId) === (student._id || student.id));
            return [student._id || student.id, existing?.status || 'present'];
          })
        )
      );
    } catch (err) {
      notify(apiErrorMessage(err), 'error');
    }
  }

  useEffect(() => {
    loadRoster();
  }, []);

  async function saveAttendance() {
    if (!className || !section) {
      notify('Class and section are required for attendance.', 'error');
      return;
    }
    const body = {
      date,
      class: className,
      section,
      records: students.map((student) => ({ student: student._id || student.id, status: records[student._id || student.id] || 'present' }))
    };
    try {
      await request(attendance ? `/attendance/${attendance._id || attendance.id}` : '/attendance', {
        token,
        method: attendance ? 'PUT' : 'POST',
        body
      });
      notify(attendance ? 'Attendance updated.' : 'Attendance marked.');
      loadRoster();
    } catch (err) {
      notify(apiErrorMessage(err), 'error');
    }
  }

  return (
    <section className="panel-stack">
      <div className="toolbar" data-reveal>
        <label>
          Date
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label>
          Class
          <input value={className} onChange={(event) => setClassName(event.target.value)} placeholder="10" />
        </label>
        <label>
          Section
          <input value={section} onChange={(event) => setSection(event.target.value)} placeholder="A" />
        </label>
        <button className="ghost-btn" onClick={loadRoster}>
          <CalendarDays size={18} />
          Load
        </button>
      </div>

      <article className="data-panel" data-reveal>
        <div className="section-head">
          <div>
            <p className="eyebrow">{attendance ? 'Edit Existing Entry' : 'New Match Sheet'}</p>
            <h3>Mark Attendance</h3>
          </div>
          <button className="primary-btn" onClick={saveAttendance} disabled={!students.length}>
            <ClipboardCheck size={18} />
            {attendance ? 'Update Attendance' : 'Save Attendance'}
          </button>
        </div>
        <div className="attendance-list">
          {students.map((student) => {
            const id = student._id || student.id;
            return (
              <div className="attendance-row" key={id}>
                <div>
                  <strong>{student.name}</strong>
                  <span>Roll {student.rollNumber} - Class {student.class}-{student.section}</span>
                </div>
                <div className="segmented">
                  <button className={records[id] === 'present' ? 'selected present' : ''} onClick={() => setRecords({ ...records, [id]: 'present' })}>Present</button>
                  <button className={records[id] === 'absent' ? 'selected absent' : ''} onClick={() => setRecords({ ...records, [id]: 'absent' })}>Absent</button>
                </div>
              </div>
            );
          })}
          {!students.length && <p className="empty">Load a class roster to mark attendance.</p>}
        </div>
      </article>
    </section>
  );
}
