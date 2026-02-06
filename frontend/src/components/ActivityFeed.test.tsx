import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ActivityFeed } from './ActivityFeed';

const mockActivities = [
  {
    id: '1',
    activity_type: 'code' as const,
    content: 'console.log("Hello World");',
    timestamp: new Date('2026-02-07T10:00:00Z'),
    file_path: 'src/index.ts',
  },
  {
    id: '2',
    activity_type: 'command' as const,
    content: 'npm test',
    timestamp: new Date('2026-02-07T10:01:00Z'),
  },
  {
    id: '3',
    activity_type: 'file_operation' as const,
    content: 'Created file: package.json',
    timestamp: new Date('2026-02-07T10:02:00Z'),
  },
  {
    id: '4',
    activity_type: 'tool_call' as const,
    content: 'Git commit completed',
    timestamp: new Date('2026-02-07T10:03:00Z'),
  },
];

describe('ActivityFeed', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-02-07T10:05:00Z'));
  });

  it('renders empty state when no activities', () => {
    render(<ActivityFeed activities={[]} />);
    expect(screen.getByText('No activity yet')).toBeInTheDocument();
  });

  it('renders activity items with content', () => {
    render(<ActivityFeed activities={mockActivities} />);

    expect(screen.getByText(/console.log/)).toBeInTheDocument();
    expect(screen.getByText(/npm test/)).toBeInTheDocument();
    expect(screen.getByText(/Created file/)).toBeInTheDocument();
    expect(screen.getByText(/Git commit/)).toBeInTheDocument();
  });

  it('displays file path when present', () => {
    render(<ActivityFeed activities={mockActivities} />);
    expect(screen.getByText('src/index.ts')).toBeInTheDocument();
  });

  it('limits activities to maxItems', () => {
    const manyActivities = Array.from({ length: 20 }, (_, i) => ({
      id: `${i}`,
      activity_type: 'code' as const,
      content: `Activity ${i}`,
      timestamp: new Date(),
    }));

    const { container } = render(<ActivityFeed activities={manyActivities} maxItems={5} />);
    const activityElements = container.querySelectorAll('.animate-fade-in');
    expect(activityElements.length).toBe(5);
  });

  it('truncates long content', () => {
    const longContent = 'a'.repeat(150);
    const longActivity = [
      {
        id: '1',
        activity_type: 'code' as const,
        content: longContent,
        timestamp: new Date(),
      },
    ];

    render(<ActivityFeed activities={longActivity} />);
    const content = screen.getByText(/a{100,}/);
    expect(content.textContent).toContain('...');
  });

  it('truncates multi-line content', () => {
    const multiLineActivity = [
      {
        id: '1',
        activity_type: 'code' as const,
        content: 'Line 1\nLine 2\nLine 3\nLine 4\nLine 5',
        timestamp: new Date(),
      },
    ];

    render(<ActivityFeed activities={multiLineActivity} />);
    const content = screen.getByText(/Line 1/);
    expect(content.textContent).toContain('...');
  });

  it('displays relative timestamps', () => {
    const recentActivity = [
      {
        id: '1',
        activity_type: 'code' as const,
        content: 'Recent activity',
        timestamp: new Date('2026-02-07T10:04:50Z'), // 10 seconds ago
      },
    ];

    const { container } = render(<ActivityFeed activities={recentActivity} />);
    // Check that activity has a title attribute with timestamp
    const activityElement = container.querySelector('[title]');
    expect(activityElement).not.toBeNull();
    expect(activityElement?.getAttribute('title')).toMatch(/ago/);
  });

  it('applies correct color classes for activity types', () => {
    const { container } = render(<ActivityFeed activities={mockActivities} />);

    // Check that color classes are applied (via icon className)
    const icons = container.querySelectorAll('svg');
    expect(icons.length).toBeGreaterThan(0);

    // Each icon should have a color class
    icons.forEach((icon) => {
      const className = icon.className.baseVal;
      expect(
        className.includes('text-green-400') ||
          className.includes('text-yellow-400') ||
          className.includes('text-blue-400') ||
          className.includes('text-purple-400')
      ).toBe(true);
    });
  });

  it('renders activities in order (oldest to newest)', () => {
    const { container } = render(<ActivityFeed activities={mockActivities} />);
    const activityTexts = Array.from(container.querySelectorAll('pre')).map(
      (pre) => pre.textContent
    );

    expect(activityTexts[0]).toContain('console.log');
    expect(activityTexts[1]).toContain('npm test');
    expect(activityTexts[2]).toContain('Created file');
    expect(activityTexts[3]).toContain('Git commit');
  });

  it('applies fade-in animation to activities', () => {
    const { container } = render(<ActivityFeed activities={mockActivities} />);
    const activityElements = container.querySelectorAll('.animate-fade-in');
    expect(activityElements.length).toBe(4);
  });

  it('has scrollable container', () => {
    const { container } = render(<ActivityFeed activities={mockActivities} />);
    const scrollContainer = container.querySelector('.overflow-y-auto');
    expect(scrollContainer).toBeInTheDocument();
  });
});
