import { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "@/components/ui/button";

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode;
  onReset?: () => void;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
};

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.group("ErrorBoundary caught an error");
    console.error(error);
    console.error(errorInfo.componentStack);
    console.groupEnd();

    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      const { fallback } = this.props;
      const isDevelopment = import.meta.env.MODE !== "production";

      if (fallback) {
        return fallback;
      }

      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
          <div className="max-w-lg space-y-4">
            <h1 className="text-3xl font-semibold">Something went wrong</h1>
            <p className="text-muted-foreground">
              We hit a snag while loading this page. Please try again and the issue may resolve itself.
            </p>
            {isDevelopment && this.state.error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-left text-sm">
                <p className="font-medium text-destructive">{this.state.error.message}</p>
                {this.state.errorInfo?.componentStack && (
                  <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap text-xs text-destructive">
                    {this.state.errorInfo.componentStack}
                  </pre>
                )}
              </div>
            )}
            <div className="flex justify-center">
              <Button variant="secondary" onClick={this.handleReset}>
                Try Again
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

