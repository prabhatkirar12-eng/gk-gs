import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F3F5] text-[#25151E] flex items-center justify-center p-6">
          <div className="clay-surface max-w-lg w-full p-8 space-y-4 text-center">
            <h1 className="font-hindi text-xl font-extrabold text-[#25151E]">कुछ तकनीकी दिक्कत आई</h1>
            <p className="font-hindi text-sm text-[#513342] break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="clay-btn-primary px-5 py-2.5 font-hindi text-xs font-bold cursor-pointer"
            >
              पेज दोबारा लोड करें
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
