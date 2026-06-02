import React, { Component, ErrorInfo, ReactNode } from "react";
import { logAppError } from "../errorLogger";
import ErrorFallback from "./ErrorFallback";

interface Props {
  children: ReactNode;
  moduleName: string;
  userContext?: { name: string; role: string; email: string };
  onGoHome?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorId: string;
  timestamp: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorId: "",
      timestamp: "",
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const timestamp = new Date().toISOString();
    const errorId = `ERR-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    
    this.setState({
      errorId,
      timestamp,
    });

    console.error(`ErrorBoundary caught error in [${this.props.moduleName}]:`, error, errorInfo);

    // Call central logAppError which records in localStorage and posts to the API
    logAppError(this.props.moduleName, error, this.props.userContext).catch((err) => {
      console.error("Error logging failed", err);
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorId: "",
      timestamp: "",
    });
  };

  handleGoHome = () => {
    this.handleReset();
    if (this.props.onGoHome) {
      this.props.onGoHome();
    }
  };

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        <ErrorFallback
          error={this.state.error}
          errorId={this.state.errorId || `ERR-${Date.now()}`}
          moduleName={this.props.moduleName}
          timestamp={this.state.timestamp || new Date().toISOString()}
          onReset={this.handleReset}
          onGoHome={this.handleGoHome}
        />
      );
    }

    return this.props.children;
  }
}
