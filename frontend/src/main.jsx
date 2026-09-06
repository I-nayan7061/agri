import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ errorInfo });
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '30px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '40px auto', background: '#fee2e2', borderRadius: '12px', color: '#991b1b', border: '1px solid #fca5a5' }}>
          <h2 style={{ margin: '0 0 10px', fontSize: '1.4rem' }}>⚠️ Application Error</h2>
          <p style={{ fontWeight: 'bold', fontSize: '1rem' }}>{this.state.error?.toString()}</p>
          <pre style={{ background: '#ffffff', padding: '16px', borderRadius: '8px', overflowX: 'auto', fontSize: '12px', color: '#0f172a' }}>
            {this.state.error?.stack}
          </pre>
          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <button 
              onClick={() => window.location.reload()}
              style={{ padding: '10px 18px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Reload Page
            </button>
            <button 
              onClick={() => { localStorage.clear(); window.location.reload(); }}
              style={{ padding: '10px 18px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Clear Storage & Reset
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
)
