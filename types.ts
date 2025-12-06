
export type IssueStatus = 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED';

export enum IssueCategory {
  POTHOLE = 'POTHOLE',
  STREETLIGHT = 'STREETLIGHT',
  GARBAGE = 'GARBAGE',
  WATER = 'WATER',
  OTHER = 'OTHER'
}

export enum IssueSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export enum IssueZone {
  DOWNTOWN = 'DOWNTOWN',
  NORTH_SIDE = 'NORTH_SIDE',
  SOUTH_SIDE = 'SOUTH_SIDE',
  EAST_END = 'EAST_END',
  WEST_END = 'WEST_END',
  INDUSTRIAL = 'INDUSTRIAL',
  SUBURBS = 'SUBURBS'
}

export interface Comment {
  id: string;
  authorName: string;
  text: string;
  createdAt: number;
  isAdmin?: boolean;
}

export interface StatusHistory {
  id: string;
  issueId: string;
  fromStatus: IssueStatus;
  toStatus: IssueStatus;
  note?: string;
  changedAt: number; // timestamp
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  severity: IssueSeverity;
  zone: IssueZone; // New Feature
  landmark: string;
  latitude?: number;
  longitude?: number;
  status: IssueStatus;
  createdAt: number;
  updatedAt: number;
  photos: string[]; // Base64 strings
  supportCount: number;
  reporterName?: string;
  reporterEmail?: string;
  history: StatusHistory[];
  comments: Comment[]; // New Feature
}

export interface AnalyticsData {
  total: number;
  resolved: number;
  open: number;
  byCategory: Record<string, number>;
  byStatus: Record<string, number>;
  byZone: Record<string, number>;
  avgResolutionTimeHours: number;
  coordinates: {lat: number, lng: number}[]; // For Heatmap
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: number;
}

export interface UserStats {
  karma: number;
  rank: 'Citizen' | 'Scout' | 'Ranger' | 'Guardian';
  actions: number;
  badges: Badge[]; // New Feature
}
