import { useEffect, useState } from 'react';
import { Edit3, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { apiErrorMessage, request } from '../api/client.js';
import StudentForm from '../components/students/StudentForm.jsx';

export default function Students({ token, notify }) {
  const [students, setStudents] = useState([]);
  const [filters, setFilters] = useState({ search: '', class: '', section: '' });
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
      const data = await request(`/students?${params}`, { token });
      setStudents(data.students || data);
    } catch (err) {
      notify(apiErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveStudent(form) {
    try {
      await request(editing ? `/students/${editing._id || editing.id}` : '/students', {
        token,
        method: editing ? 'PUT' : 'POST',
        body: form
      });
      notify(editing ? 'Student updated.' : 'Student created.');
      setEditing(null);
      setShowForm(false);
      load();
    } catch (err) {
      notify(apiErrorMessage(err), 'error');
    }
  }

  async function deleteStudent(student) {
    if (!confirm(`Delete ${student.name}? Attendance history will remain on the backend.`)) return;
    try {
      await request(`/students/${student._id || student.id}`, { token, method: 'DELETE' });
      notify('Student deleted.');
      load();
    } catch (err) {
      notify(apiErrorMessage(err), 'error');
    }
  }

  async function resetCredentials(student) {
    if (!confirm(`Reset login credentials for ${student.name}? They will need to register again.`)) return;
    try {
      await request(`/students/${student._id || student.id}/reset-credentials`, { token, method: 'PATCH' });
      notify('Student login reset. They can self-register again.');
      load();
    } catch (err) {
      notify(apiErrorMessage(err), 'error');
    }
  }

  return (
    <section className="panel-stack">
      <div className="toolbar" data-reveal>
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search roster" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
        </div>
        <input placeholder="Class" value={filters.class} onChange={(event) => setFilters({ ...filters, class: event.target.value })} />
        <input placeholder="Section" value={filters.section} onChange={(event) => setFilters({ ...filters, section: event.target.value })} />
        <button className="ghost-btn" onClick={load}>Filter</button>
        <button className="primary-btn" onClick={() => { setEditing(null); setShowForm(true); }}>
          <Plus size={18} />
          Add Student
        </button>
      </div>

      {(showForm || editing) && (
        <article className="data-panel" data-reveal>
          <h3>{editing ? 'Edit Student' : 'New Student'}</h3>
          <StudentForm initial={editing} onSubmit={saveStudent} onCancel={() => { setEditing(null); setShowForm(false); }} />
        </article>
      )}

      <article className="data-panel" data-reveal>
        <div className="section-head">
          <h3>Student Roster</h3>
          <span>{loading ? 'Loading...' : `${students.length} students`}</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll No.</th>
                <th>Class</th>
                <th>Section</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id || student.id}>
                  <td>{student.name}</td>
                  <td>{student.rollNumber}</td>
                  <td>{student.class}</td>
                  <td>{student.section}</td>
                  <td className="actions">
                    <button className="icon-btn" onClick={() => setEditing(student)} aria-label="Edit student">
                      <Edit3 size={16} />
                    </button>
                    <button className="icon-btn" onClick={() => resetCredentials(student)} aria-label="Reset student login">
                      <ShieldCheck size={16} />
                    </button>
                    <button className="icon-btn danger" onClick={() => deleteStudent(student)} aria-label="Delete student">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {!students.length && (
                <tr>
                  <td colSpan="5" className="empty">No students found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
