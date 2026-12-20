import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Application error caught by ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#070b14] text-[#f4f2ed]">
          <p className="font-[var(--font-display)] text-xl text-[#ecc474] mb-3">
            Something went wrong
          </p>
          <p className="text-sm text-[#a6b0c3] mb-5 max-w-md">
            Please reload the page to continue browsing the portfolio.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-10 px-5 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold hover:bg-[#ecc474] transition-colors"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
