import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LoadingState, ErrorState } from './ConnectionStatus';

describe('LoadingState', () => {
  it('should render loading spinner and message', () => {
    render(<LoadingState />);

    expect(screen.getByText(/connecting to virtual office/i)).toBeInTheDocument();
    expect(screen.getByText(/please wait/i)).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('should render custom message', () => {
    render(<LoadingState message="Custom loading message" />);

    expect(screen.getByText('Custom loading message')).toBeInTheDocument();
  });
});

describe('ErrorState', () => {
  it('should render error message', () => {
    render(<ErrorState />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Connection Error')).toBeInTheDocument();
    expect(
      screen.getByText(/failed to connect to virtual office backend/i)
    ).toBeInTheDocument();
  });

  it('should render custom error message', () => {
    render(<ErrorState message="Custom error message" />);

    expect(screen.getByText('Custom error message')).toBeInTheDocument();
  });

  it('should display error details when provided', () => {
    const error = new Error('Test error message');

    render(<ErrorState error={error} />);

    expect(screen.getByText('Technical details')).toBeInTheDocument();
    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('should call onRetry when retry button is clicked', () => {
    const onRetry = vi.fn();

    render(<ErrorState onRetry={onRetry} />);

    const retryButton = screen.getByRole('button', { name: /retry connection/i });
    fireEvent.click(retryButton);

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('should not render retry button when onRetry is not provided', () => {
    render(<ErrorState />);

    const retryButton = screen.queryByRole('button', { name: /retry connection/i });
    expect(retryButton).not.toBeInTheDocument();
  });

  it('should display backend connection hint', () => {
    render(<ErrorState />);

    expect(screen.getByText(/localhost:3001/i)).toBeInTheDocument();
  });
});
