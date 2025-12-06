
import React, { useState, useEffect } from 'react';
import { getIssues } from '../services/dataService';
import { Issue, IssueCategory, IssueZone } from '../types';
import IssueCard from '../components/IssueCard';
import { Filter, Search } from 'lucide-react';

const IssueList: React.FC = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [filteredIssues, setFilteredIssues] = useState<Issue[]>([]);
  
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [zoneFilter, setZoneFilter] = useState<string>('ALL'); // New Filter
  const [sortBy, setSortBy] = useState<string>('NEWEST');

  useEffect(() => {
    const data = getIssues();
    setIssues(data);
    setFilteredIssues(data);
  }, []);

  useEffect(() => {
    let result = [...issues];
    if (statusFilter !== 'ALL') result = result.filter(i => i.status === statusFilter);
    if (categoryFilter !== 'ALL') result = result.filter(i => i.category === categoryFilter);
    if (zoneFilter !== 'ALL') result = result.filter(i => i.zone === zoneFilter);

    switch (sortBy) {
      case 'NEWEST': result.sort((a, b) => b.createdAt - a.createdAt); break;
      case 'SUPPORT': result.sort((a, b) => b.supportCount - a.supportCount); break;
      case 'SEVERITY': 
        const sevMap = { LOW: 1, MEDIUM: 2, HIGH: 3 };
        result.sort((a, b) => sevMap[b.severity] - sevMap[a.severity]); 
        break;
    }
    setFilteredIssues(result);
  }, [issues, statusFilter, categoryFilter, zoneFilter, sortBy]);

  const selectClasses = "form-select block w-full md:w-auto rounded-lg border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-sm text-sm py-2.5 px-3 outline-none focus:ring-2 focus:ring-blue-500 transition-all";

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-200 dark:border-slate-700 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Community Issues</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Browse, track, and support issues in your area.</p>
        </div>
        <div className="text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
          Showing {filteredIssues.length} issues
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col md:flex-row gap-4 items-center">
        <div className="flex items-center space-x-2 flex-grow w-full md:w-auto">
          <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-md">
            <Filter className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-300">Filter By:</span>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full md:w-auto">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClasses}>
            <option value="ALL">All Statuses</option>
            <option value="NEW">New</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={selectClasses}>
            <option value="ALL">All Categories</option>
            {Object.values(IssueCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>

          <select value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)} className={selectClasses}>
            <option value="ALL">All Zones</option>
            {Object.values(IssueZone).map(z => <option key={z} value={z}>{z.replace('_', ' ')}</option>)}
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={selectClasses}>
            <option value="NEWEST">Newest First</option>
            <option value="SUPPORT">Most Supported</option>
            <option value="SEVERITY">Highest Severity</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredIssues.length > 0 ? (
          filteredIssues.map((issue, index) => (
            <div key={issue.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
              <IssueCard issue={issue} />
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
            <p className="text-slate-500 dark:text-slate-400 font-medium">No issues found matching your filters.</p>
            <button onClick={() => {setStatusFilter('ALL'); setCategoryFilter('ALL'); setZoneFilter('ALL');}} className="mt-2 text-blue-600 dark:text-blue-400 font-bold text-sm">Clear all filters</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default IssueList;
