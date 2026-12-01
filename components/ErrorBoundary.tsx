'use client';

import React from 'react';
import Link from 'next/link';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-6 py-20 bg-[#0b0a09] text-[#f4efe6]">
          <div className="max-w-lg w-full border border-[#c89d54]/30 bg-[#141210] p-8 space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#dfb86c]">Notice</p>
            <h2 className="text-3xl font-bold tracking-tight">
              Something went wrong while loading this view
            </h2>
            <p className="text-sm font-normal text-[#e4dbcc] leading-relaxed">
              Please refresh the page or return to the home view. If the issue persists, call us directly at +91 99450 20497.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#f4efe6] transition-colors cursor-pointer"
              >
                Try Again
              </button>
              <Link
                href="/"
                className="px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] border border-[#c89d54]/35 text-[#f4efe6] hover:border-[#f4efe6] transition-colors"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
