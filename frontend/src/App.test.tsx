import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders Virtual Office heading', () => {
    render(<App />);
    expect(screen.getByText('Virtual Office')).toBeInTheDocument();
  });

  it('renders coming soon message', () => {
    render(<App />);
    expect(screen.getByText(/Coming Soon/i)).toBeInTheDocument();
  });
});
