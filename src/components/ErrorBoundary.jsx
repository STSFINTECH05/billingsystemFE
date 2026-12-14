import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Page ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-white border border-red-200 rounded-xl p-6 max-w-xl mx-auto my-8 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-red-50 text-red-600 shrink-0">
              <AlertTriangle size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-base font-bold text-slate-900">Something went wrong on this page</h2>
              <p className="text-sm text-slate-600 mt-1">
                {this.state.error?.message || 'An unexpected rendering error occurred.'}
              </p>
              <div className="flex items-center gap-2 mt-4">
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="btn-primary text-xs py-1.5 px-3"
                >
                  <RotateCcw size={14} /> Try Again
                </button>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="btn-outline text-xs py-1.5 px-3"
                >
                  Reload App
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
