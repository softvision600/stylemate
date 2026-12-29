import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let message = 'Something went wrong while displaying your style workspace.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.error.includes('permissions')
          ? 'You do not have permission to view this record. Please sign in with your account.'
          : parsed.error;
      }
    } catch {
      if (error.message) message = error.message;
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF9F0] flex items-center justify-center p-6">
          <div className="memphis-card rounded-2xl bg-white max-w-md w-full p-8 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-[#FF6B81] text-white border-2 border-[#24243A] flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#24243A] mb-2">
              Let’s refresh this view
            </h1>
            <p className="text-sm text-[#24243A]/75 mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="memphis-btn bg-[#FFE45E] text-[#24243A] font-semibold px-6 py-2.5 rounded-xl inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
