import React, { useEffect, useRef } from 'react';
import { Code, Terminal, FileText, Wrench } from 'lucide-react';

interface Activity {
  id: string;
  activity_type: 'code' | 'command' | 'file_operation' | 'tool_call';
  content: string;
  timestamp: Date;
  file_path?: string;
}

interface ActivityFeedProps {
  activities: Activity[];
  maxItems?: number;
}

const ACTIVITY_ICONS = {
  code: Code,
  command: Terminal,
  file_operation: FileText,
  tool_call: Wrench,
};

const ACTIVITY_COLORS = {
  code: 'text-green-400',
  command: 'text-yellow-400',
  file_operation: 'text-blue-400',
  tool_call: 'text-purple-400',
};

function formatTimestamp(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);

  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  return date.toLocaleDateString();
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function truncateContent(content: string, maxLines: number = 2): string {
  const lines = content.split('\n');
  if (lines.length <= maxLines) {
    return content.length > 100 ? content.slice(0, 100) + '...' : content;
  }
  return lines.slice(0, maxLines).join('\n') + '...';
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities, maxItems = 10 }) => {
  const feedRef = useRef<HTMLDivElement>(null);
  const isUserScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  // Auto-scroll to bottom when new activity arrives
  useEffect(() => {
    if (feedRef.current && !isUserScrollingRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [activities]);

  const handleScroll = () => {
    if (!feedRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = feedRef.current;
    const isAtBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 10;

    // User scrolled away from bottom
    if (!isAtBottom) {
      isUserScrollingRef.current = true;
    } else {
      isUserScrollingRef.current = false;
    }

    // Clear existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    // Resume auto-scroll after 2 seconds of no scrolling
    scrollTimeoutRef.current = setTimeout(() => {
      if (feedRef.current) {
        const currentIsAtBottom =
          Math.abs(
            feedRef.current.scrollHeight -
              feedRef.current.clientHeight -
              feedRef.current.scrollTop
          ) < 10;
        if (currentIsAtBottom) {
          isUserScrollingRef.current = false;
        }
      }
    }, 2000);
  };

  const recentActivities = activities.slice(-maxItems);

  if (recentActivities.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-xs text-text-tertiary font-mono">
        No activity yet
      </div>
    );
  }

  return (
    <div
      ref={feedRef}
      className="h-full overflow-y-auto overflow-x-hidden px-2 py-1 space-y-1 scrollbar-thin scrollbar-thumb-surface-tertiary scrollbar-track-transparent"
      onScroll={handleScroll}
    >
      {recentActivities.map((activity) => {
        const Icon = ACTIVITY_ICONS[activity.activity_type];
        const colorClass = ACTIVITY_COLORS[activity.activity_type];

        return (
          <div
            key={activity.id}
            className="text-xs font-mono animate-fade-in motion-reduce:animate-none"
            title={`${formatTime(activity.timestamp)} - ${formatTimestamp(activity.timestamp)}`}
          >
            <div className="flex items-start gap-1">
              <Icon className={`w-3 h-3 mt-0.5 flex-shrink-0 ${colorClass}`} />
              <div className="flex-1 min-w-0">
                <pre className={`whitespace-pre-wrap break-words ${colorClass} opacity-90`}>
                  {truncateContent(activity.content)}
                </pre>
                {activity.file_path && (
                  <div className="text-text-tertiary text-[10px] mt-0.5">
                    {activity.file_path}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
