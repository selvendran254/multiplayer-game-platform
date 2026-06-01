import { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout.jsx';
import PlayWithFriendModal from '../components/Modal/PlayWithFriendModal.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';
import { useRequireAuth } from '../hooks/useRequireAuth.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Friends() {
  const { apiFetch } = useAuth();
  const { isReady } = useRequireAuth();
  const { emit, connected } = useSocket();
  const { t } = useLanguage();
  const toast = useToast();
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] });
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [playFriend, setPlayFriend] = useState(null);
  const [tab, setTab] = useState('online');

  useEffect(() => { if (isReady) load(); }, [isReady]);

  const load = async () => {
    setFriends(await apiFetch('/user/friends'));
    setRequests(await apiFetch('/user/friends/requests'));
  };

  const addFriend = async (username) => {
    try {
      await apiFetch('/user/friends/request', { method: 'POST', body: JSON.stringify({ username }) });
      toast(`Request sent to ${username}`, 'success');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  const respond = async (requestId, accept) => {
    await apiFetch('/user/friends/respond', { method: 'POST', body: JSON.stringify({ requestId, accept }) });
    toast(accept ? 'Friend added!' : 'Request rejected', accept ? 'success' : 'info');
    load();
  };

  const removeFriend = async (friendId, username) => {
    if (!confirm(`Remove ${username} from friends?`)) return;
    try {
      await apiFetch(`/user/friends/${friendId}`, { method: 'DELETE' });
      toast('Friend removed', 'info');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  const cancelRequest = async (requestId) => {
    await apiFetch('/user/friends/respond', { method: 'POST', body: JSON.stringify({ requestId, accept: false }) });
    toast('Request cancelled', 'info');
    load();
  };

  const searchUsers = async () => {
    if (!search.trim()) return;
    setResults(await apiFetch(`/user/search?q=${encodeURIComponent(search)}`));
  };

  if (!isReady) return <div className="loading-screen"><div className="spinner" /></div>;

  const online = friends.filter((f) => f.isOnline);
  const offline = friends.filter((f) => !f.isOnline);
  const displayList = tab === 'online' ? online : tab === 'offline' ? offline : friends;

  return (
    <AppLayout title={`👥 ${t('friends')}`} subtitle="Add friends and play together in real-time">
      {/* Search */}
      <div className="card mb-2">
        <h3 className="font-display mb-1" style={{ fontWeight: 700 }}>🔍 Find Players</h3>
        <div className="flex gap-1">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('searchFriends')} onKeyDown={(e) => e.key === 'Enter' && searchUsers()} />
          <button className="btn btn-primary" onClick={searchUsers}>Search</button>
        </div>
        {results.length > 0 && (
          <div className="mt-2">
            {results.map((u) => (
              <div key={u._id} className="flex justify-between items-center" style={{ padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
                <div className="flex items-center gap-1">
                  <div className="avatar avatar-sm">{u.avatar || u.username[0]}</div>
                  <span style={{ fontWeight: 600 }}>{u.username}</span>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => addFriend(u.username)}>+ Add</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Outgoing requests */}
      {requests.outgoing?.length > 0 && (
        <div className="card mb-2">
          <h3 className="font-display mb-1" style={{ fontWeight: 700 }}>📤 Sent Requests</h3>
          {requests.outgoing.map((r) => (
            <div key={r._id} className="flex justify-between items-center mt-1">
              <div className="flex items-center gap-1">
                <div className="avatar avatar-sm">{r.to?.username?.[0]}</div>
                <span>{r.to?.username}</span>
                <span className="badge badge-warning">Pending</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => cancelRequest(r._id)}>Cancel</button>
            </div>
          ))}
        </div>
      )}

      {/* Incoming requests */}
      {requests.incoming?.length > 0 && (
        <div className="card mb-2" style={{ borderColor: 'rgba(99,102,241,0.3)' }}>
          <h3 className="font-display mb-1" style={{ fontWeight: 700 }}>📩 Friend Requests</h3>
          {requests.incoming.map((r) => (
            <div key={r._id} className="flex justify-between items-center mt-1">
              <div className="flex items-center gap-1">
                <div className="avatar avatar-sm">{r.from?.username?.[0]}</div>
                <span>{r.from?.username}</span>
              </div>
              <div className="flex gap-1">
                <button className="btn btn-primary btn-sm" onClick={() => respond(r._id, true)}>Accept</button>
                <button className="btn btn-ghost btn-sm" onClick={() => respond(r._id, false)}>Decline</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid-3 mb-2">
        <div className="stat-card text-center"><div className="stat-value">{friends.length}</div><div className="stat-label">Total Friends</div></div>
        <div className="stat-card text-center"><div className="stat-value" style={{ color: 'var(--success)' }}>{online.length}</div><div className="stat-label">Online Now</div></div>
        <div className="stat-card text-center"><div className="stat-value">{requests.incoming?.length ?? 0}</div><div className="stat-label">Pending Requests</div></div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-2 flex-wrap">
        {[['online', `🟢 Online (${online.length})`], ['all', `All (${friends.length})`], ['offline', `⚫ Offline (${offline.length})`], ['requests', `📩 Requests (${(requests.incoming?.length ?? 0) + (requests.outgoing?.length ?? 0)})`]].map(([id, label]) => (
          <button key={id} className={`btn btn-sm ${tab === id ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === 'requests' ? (
        <div className="card">
          <p className="text-muted mb-2" style={{ fontSize: '0.9rem' }}>Manage incoming and outgoing friend requests above, or search for new players.</p>
          <button className="btn btn-primary btn-sm" onClick={() => document.querySelector('input[placeholder]')?.focus()}>🔍 Search Players</button>
        </div>
      ) : displayList.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
          <h3 className="font-display" style={{ fontWeight: 700 }}>No friends yet</h3>
          <p className="text-muted mt-1">Search for players above and send friend requests!</p>
        </div>
      ) : (
        <div className="grid-2">
          {displayList.map((f) => (
            <div key={f._id} className="card card-hover flex items-center justify-between" style={{ padding: '1rem 1.25rem' }}>
              <div className="flex items-center gap-1">
                <div className="avatar">{f.avatar || f.username[0]?.toUpperCase()}</div>
                <div>
                  <div style={{ fontWeight: 700 }}>{f.username}</div>
                  <span className={`badge ${f.isOnline ? 'badge-online' : 'badge-offline'}`}>
                    {f.isOnline ? t('online') : t('offline')}
                  </span>
                </div>
              </div>
              <div className="flex gap-1">
                {f.isOnline ? (
                  <button className="btn btn-primary btn-sm" disabled={!connected} onClick={() => setPlayFriend(f)}>🎮 Play</button>
                ) : (
                  <span className="text-dim btn btn-ghost btn-sm" style={{ fontSize: '0.8rem' }}>Offline</span>
                )}
                <button className="btn btn-ghost btn-sm" title="Remove friend" onClick={() => removeFriend(f._id, f.username)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {playFriend && <PlayWithFriendModal friend={playFriend} onClose={() => setPlayFriend(null)} />}
    </AppLayout>
  );
}
