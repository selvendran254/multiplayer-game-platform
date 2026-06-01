import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useNavigate } from 'react-router-dom';

export default function Admin() {
  const { user, apiFetch } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'admin') { navigate('/'); return; }
    load();
  }, [user, navigate]);

  const load = async () => {
    setDashboard(await apiFetch('/admin/dashboard'));
    setUsers(await apiFetch('/admin/users'));
    setReports(await apiFetch('/admin/reports'));
    setRooms(await apiFetch('/admin/rooms'));
  };

  const banUser = async (id) => {
    if (confirm('Remove this user?')) {
      await apiFetch(`/admin/users/${id}`, { method: 'DELETE' });
      load();
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="mb-2">⚙️ Admin Panel</h1>
        {dashboard && (
          <div className="grid-2 mb-2">
            <div className="card text-center"><h2>{dashboard.totalUsers}</h2><p className="text-muted">Users</p></div>
            <div className="card text-center"><h2>{dashboard.totalGames}</h2><p className="text-muted">Games</p></div>
            <div className="card text-center"><h2>{dashboard.pendingReports}</h2><p className="text-muted">Reports</p></div>
            <div className="card text-center"><h2>{dashboard.activeRooms}</h2><p className="text-muted">Active Rooms</p></div>
          </div>
        )}
        <div className="card mb-2">
          <h3>Active Rooms</h3>
          {rooms.map((r) => <p key={r.code}>{r.code} — {r.type} ({r.players} players)</p>)}
        </div>
        <div className="card mb-2">
          <h3>Reports</h3>
          {reports.map((r) => (
            <div key={r._id} className="flex justify-between mt-1">
              <span>{r.reporterId?.username} → {r.reportedId?.username}: {r.reason}</span>
              <button className="btn-secondary" onClick={() => apiFetch(`/admin/reports/${r._id}`, { method: 'PUT', body: JSON.stringify({ status: 'reviewed' }) }).then(load)}>Review</button>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Users</h3>
          {users.slice(0, 20).map((u) => (
            <div key={u._id} className="flex justify-between mt-1">
              <span>{u.username} ({u.email})</span>
              <button className="btn-danger" onClick={() => banUser(u._id)}>Remove</button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
