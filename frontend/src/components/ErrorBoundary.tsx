import React from 'react';
import { Link } from 'react-router-dom';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Unhandled UI Error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
          <div className="mb-4 h-1 w-16 bg-[#81D8D0]" />
          <h1 className="font-serif text-4xl font-normal text-black">Something Went Wrong</h1>
          <p className="mt-3 max-w-md text-sm text-[#666666]">
            We encountered an unexpected error displaying this page. Our team has logged the issue.
          </p>
          <p className="mt-2 font-mono text-xs text-[#999999]">{this.state.errorMessage}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-luxury-primary"
            >
              Reload Page
            </button>
            <Link
              to="/"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="btn-luxury-outline"
            >
              Return Home
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
