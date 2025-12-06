
import { Issue, IssueStatus, StatusHistory, IssueCategory, IssueSeverity, UserStats, IssueZone, Comment, Badge } from '../types';

const STORAGE_KEY_ISSUES = 'civic_issues_v1';
const STORAGE_KEY_SUPPORTS = 'civic_supports_v1';
const STORAGE_KEY_USER_STATS = 'civic_user_stats_v1';

// Seed data
const SEED_ISSUES: Issue[] = [
  {
    id: '1',
    title: 'Deep pothole on Main St',
    description: 'There is a large pothole causing traffic slowdowns near the bakery.',
    category: IssueCategory.POTHOLE,
    severity: IssueSeverity.HIGH,
    zone: IssueZone.DOWNTOWN,
    landmark: 'Near Sweet Treats Bakery',
    status: 'NEW',
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
    photos: [],
    supportCount: 5,
    history: [],
    comments: [
      { id: 'c1', authorName: 'Neighbor', text: 'I hit this yesterday!', createdAt: Date.now() - 80000000 }
    ]
  },
  {
    id: '2',
    title: 'Streetlight flickering',
    description: 'The light is flickering constantly, making it unsafe for pedestrians.',
    category: IssueCategory.STREETLIGHT,
    severity: IssueSeverity.MEDIUM,
    zone: IssueZone.NORTH_SIDE,
    landmark: 'Corner of 5th and Elm',
    status: 'IN_PROGRESS',
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 1,
    photos: [],
    supportCount: 12,
    history: [
      {
        id: 'h1',
        issueId: '2',
        fromStatus: 'NEW',
        toStatus: 'IN_PROGRESS',
        changedAt: Date.now() - 86400000 * 1,
        note: 'Maintenance crew scheduled.'
      }
    ],
    comments: []
  }
];

export const getIssues = (): Issue[] => {
  const data = localStorage.getItem(STORAGE_KEY_ISSUES);
  if (!data) {
    localStorage.setItem(STORAGE_KEY_ISSUES, JSON.stringify(SEED_ISSUES));
    return SEED_ISSUES;
  }
  return JSON.parse(data);
};

export const saveIssue = (issue: Issue): void => {
  const issues = getIssues();
  const existingIndex = issues.findIndex((i) => i.id === issue.id);
  if (existingIndex >= 0) {
    issues[existingIndex] = issue;
  } else {
    issues.unshift(issue);
  }
  localStorage.setItem(STORAGE_KEY_ISSUES, JSON.stringify(issues));
};

export const getIssueById = (id: string): Issue | undefined => {
  return getIssues().find((i) => i.id === id);
};

export const updateIssueStatus = (id: string, newStatus: IssueStatus, note?: string): Issue | undefined => {
  const issues = getIssues();
  const issue = issues.find((i) => i.id === id);
  
  if (!issue) return undefined;

  const historyEntry: StatusHistory = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    issueId: id,
    fromStatus: issue.status,
    toStatus: newStatus,
    note,
    changedAt: Date.now()
  };

  issue.status = newStatus;
  issue.updatedAt = Date.now();
  issue.history.push(historyEntry);

  localStorage.setItem(STORAGE_KEY_ISSUES, JSON.stringify(issues));
  return issue;
};

// FEATURE: Add Comment
export const addComment = (issueId: string, text: string, authorName: string, isAdmin = false): Issue | undefined => {
  const issues = getIssues();
  const issue = issues.find(i => i.id === issueId);
  if (!issue) return undefined;

  const newComment: Comment = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    text,
    authorName,
    createdAt: Date.now(),
    isAdmin
  };

  issue.comments = issue.comments || [];
  issue.comments.push(newComment);
  localStorage.setItem(STORAGE_KEY_ISSUES, JSON.stringify(issues));
  return issue;
};

export const supportIssue = (id: string): boolean => {
  const supported = JSON.parse(localStorage.getItem(STORAGE_KEY_SUPPORTS) || '[]');
  if (supported.includes(id)) return false;

  const issues = getIssues();
  const issue = issues.find((i) => i.id === id);
  if (issue) {
    issue.supportCount++;
    localStorage.setItem(STORAGE_KEY_ISSUES, JSON.stringify(issues));
    supported.push(id);
    localStorage.setItem(STORAGE_KEY_SUPPORTS, JSON.stringify(supported));
    return true;
  }
  return false;
};

export const hasSupported = (id: string): boolean => {
  const supported = JSON.parse(localStorage.getItem(STORAGE_KEY_SUPPORTS) || '[]');
  return supported.includes(id);
};

export const getAnalytics = () => {
  const issues = getIssues();
  const total = issues.length;
  const resolved = issues.filter(i => i.status === 'RESOLVED').length;
  const open = total - resolved;
  
  const byCategory: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  const byZone: Record<string, number> = {};
  const coordinates: {lat: number, lng: number}[] = [];

  let totalResolutionTime = 0;
  let resolvedCountForTime = 0;

  issues.forEach(issue => {
    byCategory[issue.category] = (byCategory[issue.category] || 0) + 1;
    byStatus[issue.status] = (byStatus[issue.status] || 0) + 1;
    byZone[issue.zone] = (byZone[issue.zone] || 0) + 1;

    if (issue.latitude && issue.longitude) {
      coordinates.push({ lat: issue.latitude, lng: issue.longitude });
    }

    if (issue.status === 'RESOLVED') {
      const resolvedEntry = issue.history.find(h => h.toStatus === 'RESOLVED');
      const endTime = resolvedEntry ? resolvedEntry.changedAt : issue.updatedAt;
      totalResolutionTime += (endTime - issue.createdAt);
      resolvedCountForTime++;
    }
  });

  const avgResolutionTimeHours = resolvedCountForTime > 0 
    ? (totalResolutionTime / resolvedCountForTime) / (1000 * 60 * 60) 
    : 0;

  return {
    total,
    resolved,
    open,
    byCategory,
    byStatus,
    byZone,
    avgResolutionTimeHours,
    coordinates
  };
};

export const findPotentialDuplicates = (title: string, description: string): Issue[] => {
  const issues = getIssues();
  const openIssues = issues.filter(i => i.status !== 'RESOLVED');
  const tokenize = (str: string) => new Set(str.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 2));
  const inputTokens = tokenize(`${title} ${description}`);
  if (inputTokens.size === 0) return [];

  return openIssues.filter(issue => {
    const issueTokens = tokenize(`${issue.title} ${issue.description} ${issue.landmark}`);
    const intersection = new Set([...inputTokens].filter(x => issueTokens.has(x)));
    const union = new Set([...inputTokens, ...issueTokens]);
    return (intersection.size / union.size) > 0.3; 
  });
};

// --- GAMIFICATION & BADGES ---

export const getUserStats = (): UserStats => {
  const stored = localStorage.getItem(STORAGE_KEY_USER_STATS);
  if (stored) return JSON.parse(stored);
  return { karma: 0, rank: 'Citizen', actions: 0, badges: [] };
};

const checkBadges = (stats: UserStats): Badge[] => {
  const newBadges: Badge[] = [];
  const existingIds = new Set(stats.badges.map(b => b.id));

  // Badge: First Steps
  if (stats.actions >= 1 && !existingIds.has('first_step')) {
    newBadges.push({ id: 'first_step', name: 'First Steps', description: 'Performed your first civic action.', icon: 'footprint', earnedAt: Date.now() });
  }
  // Badge: Community Pillar (50 Karma)
  if (stats.karma >= 50 && !existingIds.has('pillar')) {
    newBadges.push({ id: 'pillar', name: 'Community Pillar', description: 'Earned 50 Karma points.', icon: 'column', earnedAt: Date.now() });
  }
  // Badge: Guardian (100 Karma)
  if (stats.karma >= 100 && !existingIds.has('guardian')) {
    newBadges.push({ id: 'guardian', name: 'City Guardian', description: 'Reached the highest rank.', icon: 'shield', earnedAt: Date.now() });
  }

  return newBadges;
};

export const incrementKarma = (points: number) => {
  const stats = getUserStats();
  stats.karma += points;
  stats.actions += 1;

  if (stats.karma >= 100) stats.rank = 'Guardian';
  else if (stats.karma >= 50) stats.rank = 'Ranger';
  else if (stats.karma >= 10) stats.rank = 'Scout';
  else stats.rank = 'Citizen';

  const earnedBadges = checkBadges(stats);
  if (earnedBadges.length > 0) {
    stats.badges = [...stats.badges, ...earnedBadges];
    // Alert user of new badge
    setTimeout(() => alert(`🏆 Badge Unlocked: ${earnedBadges[0].name}!`), 500);
  }

  localStorage.setItem(STORAGE_KEY_USER_STATS, JSON.stringify(stats));
  window.dispatchEvent(new Event('karma-updated'));
  return stats;
};

// --- BACKUP & RESTORE ---

export const exportData = () => {
  const data = {
    issues: getIssues(),
    supports: JSON.parse(localStorage.getItem(STORAGE_KEY_SUPPORTS) || '[]'),
    stats: getUserStats(),
    version: 1
  };
  return JSON.stringify(data, null, 2);
};

export const importData = (json: string): boolean => {
  try {
    const data = JSON.parse(json);
    if (data.version !== 1) return false;
    
    localStorage.setItem(STORAGE_KEY_ISSUES, JSON.stringify(data.issues));
    localStorage.setItem(STORAGE_KEY_SUPPORTS, JSON.stringify(data.supports));
    localStorage.setItem(STORAGE_KEY_USER_STATS, JSON.stringify(data.stats));
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
};
