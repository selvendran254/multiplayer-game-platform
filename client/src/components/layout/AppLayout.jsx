import { useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';

export default function AppLayout({ children, title, subtitle }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <header className="topnav">
          <div className="container flex items-center justify-between" style={{ width: '100%' }}>
            <div className="flex items-center gap-1">
              <button className="btn btn-ghost btn-icon mobile-menu-btn" onClick={() => setSidebarOpen(true)}>☰</button>
              {title && (
                <div>
                  <h1 className="font-display" style={{ fontSize: '1.15rem', fontWeight: 700 }}>{title}</h1>
                  {subtitle && <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{subtitle}</p>}
                </div>
              )}
            </div>
            <Link to="/" className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>🏠 Home</Link>
          </div>
        </header>
        <main className="page-wrap">
          <div className="container animate-fade-up">{children}</div>
        </main>
      </div>
    </div>
  );
}
