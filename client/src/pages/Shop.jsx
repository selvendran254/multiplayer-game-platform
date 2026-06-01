import { useState } from 'react';
import AppLayout from '../components/layout/AppLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useRequireAuth } from '../hooks/useRequireAuth.js';
import { useToast } from '../context/ToastContext.jsx';
import { SHOP_ITEMS, SHOP_CATEGORIES } from '../utils/shopItems.js';

export default function Shop() {
  const { user, apiFetch, refreshUser } = useAuth();
  const { isReady } = useRequireAuth();
  const toast = useToast();
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState('');

  const owned = user?.settings?.ownedItems || [];
  const filtered = SHOP_ITEMS.filter((i) => category === 'all' || i.type === category);

  const buy = async (item) => {
    setLoading(item.id);
    try {
      if (item.freeDaily) {
        const res = await apiFetch('/user/shop/free-bonus', { method: 'POST' });
        toast(`+${res.reward} coins claimed!`, 'success');
      } else {
        await apiFetch('/user/shop/purchase', { method: 'POST', body: JSON.stringify({ itemId: item.id }) });
        toast(`${item.name} purchased!`, 'success');
      }
      refreshUser();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading('');
    }
  };

  if (!isReady) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <AppLayout title="🛒 Coin Shop" subtitle="Spend coins on avatars, themes & boosts">
      <div className="grid-3 mb-3">
        <div className="stat-card text-center"><div className="stat-value text-gradient">{user?.coins ?? 0}</div><div className="stat-label">🪙 Your Coins</div></div>
        <div className="stat-card text-center"><div className="stat-value">{owned.length}</div><div className="stat-label">Items Owned</div></div>
        <div className="stat-card text-center"><div className="stat-value">{SHOP_ITEMS.length}</div><div className="stat-label">Shop Items</div></div>
      </div>

      <div className="flex gap-1 mb-2 flex-wrap">
        {SHOP_CATEGORIES.map((c) => (
          <button key={c.id} className={`btn btn-sm ${category === c.id ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCategory(c.id)}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      <div className="grid-3">
        {filtered.map((item) => {
          const isOwned = owned.includes(item.id) || (item.freeDaily && owned.includes(`freeBonus_${new Date().toISOString().slice(0, 10)}`));
          return (
            <div key={item.id} className="card card-hover" style={{ opacity: isOwned && !item.freeDaily ? 0.7 : 1 }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{item.emoji}</div>
              <h3 style={{ fontWeight: 700 }}>{item.name}</h3>
              <p className="text-muted mb-1" style={{ fontSize: '0.85rem' }}>{item.desc}</p>
              <div className="flex justify-between items-center mt-2">
                <span className="badge badge-warning">{item.freeDaily ? 'FREE daily' : `🪙 ${item.price}`}</span>
                <button
                  className="btn btn-primary btn-sm"
                  disabled={!!loading || (isOwned && !item.freeDaily)}
                  onClick={() => buy(item)}
                >
                  {loading === item.id ? '...' : isOwned && !item.freeDaily ? 'Owned ✓' : item.freeDaily ? 'Claim' : 'Buy'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card mt-3">
        <h3 className="font-display mb-1" style={{ fontWeight: 700 }}>💡 How to earn coins</h3>
        <div className="grid-2">
          {[['🏆 Win a game', '+20 coins'], ['📅 Daily challenge', '+50 coins'], ['🎁 Free bonus', '+25 coins/day'], ['🏅 Tournament win', '+100 coins']].map(([t, v]) => (
            <div key={t} className="flex justify-between" style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
              <span>{t}</span><span className="text-gradient" style={{ fontWeight: 700 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
