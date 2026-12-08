import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { healthApi } from '../services/api';
import { useToast } from '../hooks/useToast';

export default function SetupPlaceholderPage({ title, description }) {
  const [health, setHealth] = useState({ status: 'checking', data: null, error: null });
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    healthApi
      .check()
      .then((res) => {
        if (active) setHealth({ status: 'online', data: res, error: null });
      })
      .catch((err) => {
        if (active) setHealth({ status: 'offline', data: null, error: err.message });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page-container fade-in">
      <div className="card" style={{ maxWidth: 720, margin: '2rem auto', padding: '2rem' }}>
        <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          Phase 2 • React Setup Verified
        </p>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.65rem' }}>{title}</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{description}</p>

        <div
          style={{
            padding: '1rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--surface-subtle)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}
        >
          {health.status === 'checking' && (
            <>
              <Loader2 size={18} />
              <span>Checking Express backend connection via <code>/api/health</code>...</span>
            </>
          )}
          {health.status === 'online' && (
            <>
              <CheckCircle2 size={18} color="#2A855A" />
              <div>
                <strong>Backend Connected:</strong> {health.data?.service} ({health.data?.status})
              </div>
            </>
          )}
          {health.status === 'offline' && (
            <>
              <AlertCircle size={18} color="#C43B4B" />
              <div>
                <strong>Backend Not Reachable:</strong> {health.error}. Start Express in <code>express/</code> with <code>npm run dev</code>.
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => showToast('Toast notification system is working!', 'success')}
        >
          Test Toast Notification
        </button>
      </div>
    </div>
  );
}
