import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('App crash:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '2rem', background: 'var(--bg, #070b14)', color: 'var(--text, #f1f5f9)',
        }}>
          <div className="card" style={{ maxWidth: 520, width: '100%', padding: '2rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>⚠️</div>
            <h1 className="font-display" style={{ fontWeight: 800, marginBottom: '0.5rem' }}>Something went wrong</h1>
            <p className="text-muted" style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>
              The page crashed instead of loading. Try the steps below.
            </p>
            <pre style={{
              background: 'var(--surface-hover, #1e293b)', padding: '1rem', borderRadius: 8,
              fontSize: '0.8rem', overflow: 'auto', marginBottom: '1.25rem', color: 'var(--danger, #ef4444)',
            }}>
              {this.state.error.message}
            </pre>
            <div className="flex gap-1 flex-wrap">
              <button className="btn btn-primary" onClick={() => window.location.reload()}>Reload Page</button>
              <button className="btn btn-secondary" onClick={() => {
                localStorage.clear();
                window.location.href = '/';
              }}>Clear cache & go home</button>
            </div>
            <p className="text-dim mt-2" style={{ fontSize: '0.78rem' }}>
              Also ensure MongoDB + Redis are running and backend is on port 5000.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
