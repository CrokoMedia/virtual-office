export interface Project {
  id: string;
  name: string;
  path: string;
  aiosVersion?: string;
  lastActiveAt?: Date;
  archived: boolean;
  createdAt: Date;
}
