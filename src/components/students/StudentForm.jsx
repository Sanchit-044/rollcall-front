import { useState } from 'react';

export default function StudentForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial || { name: '', rollNumber: '', class: '', section: '' });
  const fields = [
    ['name', 'Student Name'],
    ['rollNumber', 'Roll Number'],
    ['class', 'Class'],
    ['section', 'Section']
  ];

  return (
    <form className="inline-form" onSubmit={(event) => { event.preventDefault(); onSubmit(form); }}>
      {fields.map(([key, label]) => (
        <label key={key}>
          {label}
          <input required value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />
        </label>
      ))}
      <div className="form-actions">
        <button className="primary-btn">{initial ? 'Update' : 'Create'}</button>
        {onCancel && <button className="ghost-btn" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
