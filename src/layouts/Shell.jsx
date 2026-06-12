import { BarChart3, ClipboardCheck, LayoutDashboard, LogOut, ShieldCheck, Users } from 'lucide-react';

export default function Shell({ teacher, onLogout, children, route, setRoute }) {
  const nav = [
    ['dashboard', LayoutDashboard, 'Dashboard'],
    ['students', Users, 'Students'],
    ['attendance', ClipboardCheck, 'Attendance'],
    ['reports', BarChart3, 'Reports']
  ];
  const title = route
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-ball">ST</div>
          <div>
            <strong>SportTrack</strong>
            <span>Attendance Arena</span>
          </div>
        </div>
        <nav>
          {nav.map(([key, Icon, label]) => (
            <button key={key} className={route === key ? 'active' : ''} onClick={() => setRoute(key)}>
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <button className="logout" onClick={onLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>
      <div className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Teacher Console</p>
            <h1>{title}</h1>
          </div>
          <div className="profile-pill">
            <ShieldCheck size={18} />
            {teacher?.name || teacher?.email || 'Teacher'}
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
