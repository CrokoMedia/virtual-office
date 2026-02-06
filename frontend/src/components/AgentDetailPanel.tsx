import React, { useEffect, useRef, useState, useMemo } from 'react';
import { X, Copy, Check, Filter, FilterX, Download } from 'lucide-react';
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

type ActivityType = 'code' | 'command' | 'file_operation' | 'tool_call' | 'all';
type TimeRange = 'last_hour' | 'last_day' | 'all';

export const AgentDetailPanel: React.FC<AgentDetailPanelProps> = ({
  agent,
  activities,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [exported, setExported] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [typeFilter, setTypeFilter] = useState<ActivityType>('all');
  const [timeFilter, setTimeFilter] = useState<TimeRange>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [commandInput, setCommandInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [commandError, setCommandError] = useState('');
  const [commandExecuting, setCommandExecuting] = useState(false);
  const [rateLimitRemaining, setRateLimitRemaining] = useState(10);
  const [rateLimitResetTime, setRateLimitResetTime] = useState<Date | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const commandInputRef = useRef<HTMLInputElement>(null);

  // Command whitelist (from FR19)
  const ALLOWED_COMMANDS = [
    '*help',
    '*exit',
    '*status',
    '*backlog-review',
    '*backlog-summary',
    '*validate-story-draft',
    '*execute-checklist',
    '*guide',
  ];

  // Commands requiring confirmation
  const DESTRUCTIVE_COMMANDS = ['*exit', '*backlog-add'];

  // Rate limiting: Reset every minute
  useEffect(() => {
    const resetTimer = setInterval(() => {
      setRateLimitRemaining(10);
      setRateLimitResetTime(null);
    }, 60000); // 60 seconds

    return () => clearInterval(resetTimer);
  }, []);

  // Handle command submission
  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedCommand = commandInput.trim();

    // Validate command is not empty
    if (!trimmedCommand) {
      setCommandError('Please enter a command');
      return;
    }

    // Validate command starts with *
    if (!trimmedCommand.startsWith('*')) {
      setCommandError('Commands must start with *. Type *help for available commands.');
      return;
    }

    // Check rate limiting
    if (rateLimitRemaining <= 0) {
      setCommandError(
        `Rate limit exceeded. Try again in ${
          rateLimitResetTime ? Math.ceil((rateLimitResetTime.getTime() - Date.now()) / 1000) : 60
        } seconds.`
      );
      return;
    }

    // Extract base command (without arguments)
    const baseCommand = trimmedCommand.split(' ')[0];

    // Validate against whitelist
    if (!ALLOWED_COMMANDS.includes(baseCommand)) {
      setCommandError(
        `Command "${baseCommand}" not recognized. Type *help for available commands.`
      );
      return;
    }

    // Check if destructive command requires confirmation
    if (DESTRUCTIVE_COMMANDS.includes(baseCommand)) {
      const confirmed = window.confirm(
        `Are you sure you want to execute "${trimmedCommand}"? This action may have consequences.`
      );
      if (!confirmed) {
        setCommandError('Command cancelled');
        return;
      }
    }

    // Clear error
    setCommandError('');

    // Update rate limiting
    setRateLimitRemaining((prev) => prev - 1);
    if (rateLimitRemaining === 10) {
      setRateLimitResetTime(new Date(Date.now() + 60000));
    }

    // Add to history (keep last 20)
    setCommandHistory((prev) => [...prev, trimmedCommand].slice(-20));
    setHistoryIndex(-1);

    // Execute command (simulate for MVP)
    setCommandExecuting(true);
    console.log(`Executing command: ${trimmedCommand} for agent: ${agent?.id}`);

    // Simulate command execution
    setTimeout(() => {
      setCommandExecuting(false);
      setCommandInput('');

      // Simulate command response
      const response = {
        type: 'command_response',
        command: trimmedCommand,
        agent_id: agent?.id,
        status: 'success',
        output: `Command "${trimmedCommand}" executed successfully`,
        timestamp: new Date(),
      };
      console.log('Command response:', response);
    }, 500);
  };

  // Handle keyboard navigation in command input
  const handleCommandKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;

      const newIndex =
        historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(newIndex);
      setCommandInput(commandHistory[newIndex]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;

      const newIndex =
        historyIndex === commandHistory.length - 1 ? -1 : historyIndex + 1;
      setHistoryIndex(newIndex);
      setCommandInput(newIndex === -1 ? '' : commandHistory[newIndex]);
    }
  };

  // Generate filename for export
  const generateFilename = (format: 'json' | 'csv') => {
    const agentName = agent?.name || 'unknown';
    const date = new Date().toISOString().split('T')[0];
    return `virtual-office-activity-${agentName}-${date}.${format}`;
  };

  // Export activities to JSON
  const handleExportJSON = () => {
    const data = JSON.stringify(filteredActivities, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generateFilename('json');
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  // Export activities to CSV
  const handleExportCSV = () => {
    // CSV headers
    const headers = ['Timestamp', 'Agent', 'Type', 'Content', 'File Path'];

    // Escape CSV value
    const escapeCSV = (value: string) => {
      if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    };

    // Generate CSV rows
    const rows = filteredActivities.map((activity) => [
      new Date(activity.timestamp).toISOString(),
      agent?.name || '',
      activity.activity_type,
      escapeCSV(activity.content.substring(0, 200)), // Truncate to 200 chars
      escapeCSV(activity.file_path || ''),
    ]);

    // Combine headers and rows
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generateFilename('csv');
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  // Filter activities based on current filters
  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      // Filter by type
      if (typeFilter !== 'all' && activity.activity_type !== typeFilter) {
        return false;
      }

      // Filter by time range
      const now = new Date().getTime();
      const activityTime = activity.timestamp.getTime();
      if (timeFilter === 'last_hour' && now - activityTime > 3600000) {
        return false;
      }
      if (timeFilter === 'last_day' && now - activityTime > 86400000) {
        return false;
      }

      // Search by keyword
      if (searchKeyword && !activity.content.toLowerCase().includes(searchKeyword.toLowerCase())) {
        return false;
      }

      return true;
    });
  }, [activities, typeFilter, timeFilter, searchKeyword]);

  // Highlight search keyword in text
  const highlightKeyword = (text: string) => {
    if (!searchKeyword) return text;

    const regex = new RegExp(`(${searchKeyword})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-400 text-black">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  // Clear all filters
  const handleClearFilters = () => {
    setTypeFilter('all');
    setTimeFilter('all');
    setSearchKeyword('');
  };

  const hasActiveFilters = typeFilter !== 'all' || timeFilter !== 'all' || searchKeyword !== '';

  // Close on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (showExportMenu) {
          setShowExportMenu(false);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, showExportMenu, onClose]);

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
    };

    if (showExportMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showExportMenu]);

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
  }, [filteredActivities]);

  const handleCopyLog = async () => {
    const text = formatActivityForClipboard(filteredActivities);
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
                Activity Log - {filteredActivities.length} of {activities.length} operations
              </p>
            </div>
            <div className="flex items-center gap-2 ml-4">
              {/* Export Button */}
              <div className="relative" ref={exportMenuRef}>
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="p-2 rounded-md bg-surface-secondary hover:bg-surface-tertiary transition-colors duration-fast text-text-secondary hover:text-text-primary"
                  title="Export activity log"
                  aria-label="Export activity log"
                >
                  {exported ? (
                    <Check className="w-5 h-5 text-green-500" />
                  ) : (
                    <Download className="w-5 h-5" />
                  )}
                </button>
                {showExportMenu && (
                  <div className="absolute top-full right-0 mt-2 w-32 bg-surface-primary border border-surface-tertiary rounded-md shadow-lg z-50 overflow-hidden">
                    <button
                      onClick={handleExportJSON}
                      className="w-full px-4 py-2 text-left text-sm text-text-primary hover:bg-surface-secondary transition-colors"
                    >
                      Export JSON
                    </button>
                    <button
                      onClick={handleExportCSV}
                      className="w-full px-4 py-2 text-left text-sm text-text-primary hover:bg-surface-secondary transition-colors"
                    >
                      Export CSV
                    </button>
                  </div>
                )}
              </div>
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

        {/* Filter Controls */}
        <div className="flex-shrink-0 px-6 py-4 border-b border-surface-secondary bg-surface-secondary space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <Filter className="w-4 h-4 text-text-secondary" />
            <span className="text-sm font-semibold text-text-primary">Filters</span>
            {hasActiveFilters && (
              <button
                onClick={handleClearFilters}
                className="ml-auto text-xs text-text-secondary hover:text-text-primary flex items-center gap-1 transition-colors"
                title="Clear all filters"
              >
                <FilterX className="w-3 h-3" />
                Clear Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Type Filter */}
            <div>
              <label htmlFor="type-filter" className="text-xs text-text-secondary block mb-1">
                Type
              </label>
              <select
                id="type-filter"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as ActivityType)}
                className="w-full px-2 py-1 text-xs bg-surface-primary border border-surface-tertiary rounded text-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="code">Code</option>
                <option value="command">Command</option>
                <option value="file_operation">File Operation</option>
                <option value="tool_call">Tool Call</option>
              </select>
            </div>

            {/* Time Range Filter */}
            <div>
              <label htmlFor="time-filter" className="text-xs text-text-secondary block mb-1">
                Time Range
              </label>
              <select
                id="time-filter"
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value as TimeRange)}
                className="w-full px-2 py-1 text-xs bg-surface-primary border border-surface-tertiary rounded text-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Time</option>
                <option value="last_hour">Last Hour</option>
                <option value="last_day">Last 24 Hours</option>
              </select>
            </div>

            {/* Search Input */}
            <div>
              <label htmlFor="search-filter" className="text-xs text-text-secondary block mb-1">
                Search
              </label>
              <input
                id="search-filter"
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Keyword..."
                className="w-full px-2 py-1 text-xs bg-surface-primary border border-surface-tertiary rounded text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Activity Log */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-surface-tertiary scrollbar-track-transparent"
        >
          {filteredActivities.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-text-tertiary text-center p-6">
              <FilterX className="w-12 h-12 mb-3 opacity-50" />
              <p className="text-sm">
                {hasActiveFilters
                  ? 'No activities match your filters'
                  : 'No activity yet'}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={handleClearFilters}
                  className="mt-3 text-xs text-blue-500 hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            filteredActivities.map((activity) => (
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
                  {highlightKeyword(activity.content)}
                </pre>
              </div>
            ))
          )}
        </div>

        {/* Command Input (only visible when agent is online) */}
        {agent.status === 'online' && (
          <div className="flex-shrink-0 p-4 border-t border-surface-secondary bg-surface-primary">
            <form onSubmit={handleCommandSubmit} className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <input
                    ref={commandInputRef}
                    type="text"
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    onKeyDown={handleCommandKeyDown}
                    placeholder="Type command (e.g., *help, *status)..."
                    className="w-full px-3 py-2 pr-20 text-sm bg-surface-secondary border border-surface-tertiary rounded text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    disabled={commandExecuting}
                    aria-label="Agent command input"
                    aria-describedby="command-help"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-tertiary">
                    {rateLimitRemaining}/10
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={commandExecuting || !commandInput.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-surface-tertiary disabled:text-text-tertiary text-white text-sm rounded transition-colors font-semibold"
                  aria-label="Execute command"
                >
                  {commandExecuting ? 'Executing...' : 'Send'}
                </button>
              </div>

              {/* Error Message */}
              {commandError && (
                <div
                  className="text-xs text-red-500 bg-red-500 bg-opacity-10 px-3 py-2 rounded"
                  role="alert"
                >
                  {commandError}
                </div>
              )}

              {/* Helper Text */}
              <div id="command-help" className="text-xs text-text-tertiary">
                Press ↑/↓ to navigate command history • Type *help for available commands •{' '}
                {rateLimitRemaining} commands remaining
              </div>
            </form>
          </div>
        )}
      </div>
    </>
  );
};
