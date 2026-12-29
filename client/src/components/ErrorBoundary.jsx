import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected application error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#382923] flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white border border-[#D8BEA3] p-8 text-center space-y-4">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C]">
              Maa Boutique
            </p>
            <h1 className="font-serif text-3xl">Something went wrong</h1>
            <p className="text-sm text-[#765548]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C] transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
