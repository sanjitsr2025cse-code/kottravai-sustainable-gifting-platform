import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Kottravai ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string };
        if (parsed?.error) {
          friendlyMessage = `Database ${parsed.operationType ?? 'operation'} could not be completed: ${parsed.error}`;
        }
      } catch {
        // Keep raw message if not JSON
      }

      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-gutter-lg">
          <div className="max-w-lg w-full bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm uppercase text-error">
              Application Recovery
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Something needs your attention
            </h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {friendlyMessage}
            </p>
            <div>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container"
              >
                Return to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
