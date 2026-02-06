export type ActivityType = 'code' | 'command' | 'file_op' | 'tool_call';

export interface Activity {
  id: number;
  projectId: string;
  agentId: string;
  type: ActivityType;
  content: string;
  filePath?: string;
  timestamp: Date;
}
