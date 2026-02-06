import React, { useEffect, useRef, useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import type { Agent } from '@virtual-office/shared';

interface Activity {
  id: string;
  activity_type: 'code' | 'command' | 'file_operation' | 'tool_call';
  content: string;
  timestamp: Date;
  file_path?: string;
}

interface AgentDetailPanelProps {
  agent: Agent | null;
  activities: Activity[];
  isOpen: boolean;
  onClose: () => void;
}

const ACTIVITY_ICONS_TEXT = {
  code: '💻',
  command: '⌨️',
  file_operation: '📄',
  tool_call: '🔧',
};

const ACTIVITY_COLORS = {
  code: 'text-green-400',
  command: 'text-yellow-400',
  file_operation: 'text-blue-400',
  tool_call: 'text-purple-400',
};

function formatTimestamp(date: Date): string {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatActivityForClipboard(activities: Activity[]): string {
  return activities
    .map((activity) => {
      const timestamp = formatTimestamp(activity.timestamp);
      const type = activity.activity_type.toUpperCase();
      const filePath = activity.file_path ? ` | ${activity.file_path}` : '';
      return `${timestamp} | ${type}${filePath}\n${activity.content}\n`;
    })
    .join('\n---\n\n');
}

export const AgentDetailPanel: React.FC<AgentDetailPanelProps> = ({
  agent,
  activities,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Close on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Focus trap
  useEffect(() => {
    if (isOpen && panelRef.current) {
      const focusableElements = panelRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      const handleTab = (e: KeyboardEvent) => {
        if (e.key !== 'Tab') return;

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement?.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement?.focus();
            e.preventDefault();
          }
        }
      };

      document.addEventListener('keydown', handleTab);
      firstElement?.focus();

      return () => document.removeEventListener('keydown', handleTab);
    }
  }, [isOpen]);

  // Auto-scroll to bottom when new activities arrive
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [activities]);

  const handleCopyLog = async () => {
    const text = formatActivityForClipboard(activities);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy log:', error);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen || !agent) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-normal"
        onClick={handleBackdropClick}
        aria-hidden="true"
      />

      {/* Sidebar Panel */}
      <div
        ref={panelRef}
        className="fixed top-0 right-0 h-full w-full max-w-[600px] bg-surface-primary border-l border-surface-tertiary shadow-2xl z-50 flex flex-col animate-slide-in-right"
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        aria-describedby="panel-description"
      >
        {/* Header */}
        <div className="flex-shrink-0 p-6 border-b border-surface-secondary">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 id="panel-title" className="text-xl font-semibold text-text-primary mb-2">
                {agent.name}
                <span className="ml-2 text-sm text-text-secondary capitalize">
                  {agent.role.replace(/-/g, ' ')}
                </span>
              </h2>
              <p id="panel-description" className="text-sm text-text-secondary">
                Activity Log - Last {activities.length} operations
              </p>
            </div>
            <div className="flex items-center gap-2 ml-4">
              {/* Copy Button */}
              <button
                onClick={handleCopyLog}
                className="p-2 rounded-md bg-surface-secondary hover:bg-surface-tertiary transition-colors duration-fast text-text-secondary hover:text-text-primary"
                title="Copy activity log to clipboard"
                aria-label="Copy activity log"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-green-500" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </button>
              {/* Close Button */}
              <button
                onClick={onClose}
                className="p-2 rounded-md bg-surface-secondary hover:bg-surface-tertiary transition-colors duration-fast text-text-secondary hover:text-text-primary"
                aria-label="Close detail panel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Activity Log */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-surface-tertiary scrollbar-track-transparent"
        >
          {activities.length === 0 ? (
            <div className="flex items-center justify-center h-full text-text-tertiary">
              No activity yet
            </div>
          ) : (
            activities.map((activity) => (
              <div
                key={activity.id}
                className="bg-surface-secondary rounded-lg p-4 space-y-2 animate-fade-in motion-reduce:animate-none"
              >
                {/* Activity Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{ACTIVITY_ICONS_TEXT[activity.activity_type]}</span>
                    <span
                      className={`text-sm font-semibold uppercase ${
                        ACTIVITY_COLORS[activity.activity_type]
                      }`}
                    >
                      {activity.activity_type.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <span className="text-xs text-text-tertiary">
                    {formatTimestamp(activity.timestamp)}
                  </span>
                </div>

                {/* File Path */}
                {activity.file_path && (
                  <div className="text-xs text-text-secondary font-mono bg-surface-tertiary px-2 py-1 rounded">
                    📁 {activity.file_path}
                  </div>
                )}

                {/* Content */}
                <pre className="text-sm font-mono text-text-primary whitespace-pre-wrap break-words bg-[#1e1e1e] p-3 rounded overflow-x-auto">
                  {activity.content}
                </pre>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};
