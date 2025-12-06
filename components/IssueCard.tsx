
import React from 'react';
import { Link } from 'react-router-dom';
import { Issue, IssueSeverity, IssueStatus } from '../types';
import { MapPin, ThumbsUp, Clock, MessageCircle } from 'lucide-react';
import { formatDateTime } from '../utils';

interface Props {
  issue: Issue;
}

const statusColors: Record<IssueStatus, string> = {
  NEW: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  ASSIGNED: 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
  IN_PROGRESS: 'bg-yellow-50 text-yellow-700 border-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800',
  RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
};

const severityColors: Record<IssueSeverity, string> = {
  LOW: 'text-emerald-600 dark:text-emerald-400',
  MEDIUM: 'text-amber-600 dark:text-amber-400',
  HIGH: 'text-rose-600 dark:text-rose-400 font-bold',
};

const IssueCard: React.FC<Props> = ({ issue }) => {
  return (
    <div className="group bg-white dark:bg-slate-800 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.2)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)] border border-slate-100 dark:border-slate-700 transition-all duration-300 hover:-translate-y-1 flex flex-col h-full overflow-hidden">
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start mb-3">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusColors[issue.status]}`}>
            {issue.status.replace('_', ' ')}
          </span>
          <span className={`text-[10px] uppercase tracking-wider font-semibold ${severityColors[issue.severity]}`}>
            {issue.severity} Priority
          </span>
        </div>
        
        <Link to={`/issues/${issue.id}`} className="block">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-2 line-clamp-1">
            {issue.title}
          </h3>
        </Link>
        
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2 leading-relaxed">
          {issue.description}
        </p>

        <div className="flex items-center text-xs text-slate-400 dark:text-slate-500 mb-2">
          <MapPin className="h-3 w-3 mr-1.5 flex-shrink-0" />
          <span className="truncate">{issue.landmark}</span>
        </div>
        {issue.zone && (
          <div className="inline-block px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 font-medium">
            {issue.zone.replace('_', ' ')}
          </div>
        )}
      </div>

      <div className="bg-slate-50/50 dark:bg-slate-900/50 px-6 py-4 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center text-xs font-medium">
        <div className="flex items-center text-slate-500 dark:text-slate-400">
          <Clock className="h-3.5 w-3.5 mr-1.5" />
          <span>{formatDateTime(issue.createdAt)}</span>
        </div>
        <div className="flex items-center space-x-3">
          {issue.comments?.length > 0 && (
            <div className="flex items-center text-slate-400">
              <MessageCircle className="h-3.5 w-3.5 mr-1" />
              <span>{issue.comments.length}</span>
            </div>
          )}
          <div className="flex items-center text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-md">
            <ThumbsUp className="h-3.5 w-3.5 mr-1.5" />
            <span>{issue.supportCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueCard;
