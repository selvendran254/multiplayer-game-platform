import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function ReportModal({ reportedId, roomCode, onClose }) {
  const { apiFetch } = useAuth();
  const { t } = useLanguage();
  const [reason, setReason] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    await apiFetch('/report', { method: 'POST', body: JSON.stringify({ reportedId, reason, roomCode }) });
    setSent(true);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="card" style={{ maxWidth: 400, width: '90%' }}>
        <h3>{t('report')}</h3>
        {sent ? (
          <p className="mt-2">Report submitted. Thank you.</p>
        ) : (
          <form onSubmit={submit} className="mt-2">
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason..." rows={4} required />
            <div className="flex gap-1 mt-2">
              <button type="submit" className="btn-danger">Submit</button>
              <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
