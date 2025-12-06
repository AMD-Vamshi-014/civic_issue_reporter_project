
import React, { useState, useEffect } from 'react';
import { getIssues, updateIssueStatus, exportData, importData } from '../services/dataService';
import { Issue, IssueStatus } from '../types';
import { ShieldCheck, Search, Download, Upload, CheckSquare, Square } from 'lucide-react';
import { Link } from 'react-router-dom';

const CANNED_RESPONSES = [
  "Maintenance crew scheduled for inspection.",
  "Issue resolved successfully.",
  "Duplicate report. Closing.",
  "Not within municipal jurisdiction.",
  "Requires budget approval."
];

const Admin: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [filter, setFilter] = useState('ALL');
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (sessionStorage.getItem('admin_session') === 'true') {
      setIsAuthenticated(true);
      setIssues(getIssues());
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'admin@example.com' && password === 'admin123') {
      sessionStorage.setItem('admin_session', 'true');
      setIsAuthenticated(true);
      setIssues(getIssues());
    } else alert("Invalid credentials.");
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleBulkStatus = (status: IssueStatus) => {
    if (!confirm(`Mark ${selectedIds.size} items as ${status}?`)) return;
    selectedIds.forEach(id => updateIssueStatus(id, status, "Bulk update"));
    setIssues(getIssues());
    setSelectedIds(new Set());
  };

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `civic_backup_${Date.now()}.json`;
    a.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (importData(ev.target?.result as string)) {
        alert("Data restored successfully! Refreshing...");
        setIssues(getIssues());
      } else alert("Invalid backup file.");
    };
    reader.readAsText(file);
  };

  if (!isAuthenticated) return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 w-full max-w-md">
        <h2 className="text-2xl font-extrabold mb-8 text-center text-slate-800 dark:text-white">Staff Portal</h2>
        <form onSubmit={handleLogin} className="space-y-5">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-lg border-slate-300 p-3 text-sm" placeholder="Email" required />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-lg border-slate-300 p-3 text-sm" placeholder="Password" required />
          <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold">Secure Login</button>
        </form>
      </div>
    </div>
  );

  const filtered = filter === 'ALL' ? issues : issues.filter(i => i.status === filter);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">Staff Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage community reports</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={handleExport} className="flex items-center px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">
            <Download className="h-4 w-4 mr-2"/> Backup
          </button>
          <label className="flex items-center px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer">
            <Upload className="h-4 w-4 mr-2"/> Restore
            <input type="file" className="hidden" accept=".json" onChange={handleImport} />
          </label>
          <Link to="/admin/analytics" className="px-5 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-bold">Analytics</Link>
        </div>
      </div>

      {selectedIds.size > 0 && (
        <div className="bg-blue-600 text-white p-4 rounded-xl flex items-center justify-between animate-fade-in-up">
          <span className="font-bold">{selectedIds.size} items selected</span>
          <div className="space-x-2">
            <button onClick={() => handleBulkStatus('RESOLVED')} className="bg-white text-blue-600 px-3 py-1 rounded text-xs font-bold">Mark Resolved</button>
            <button onClick={() => handleBulkStatus('IN_PROGRESS')} className="bg-blue-500 text-white border border-blue-400 px-3 py-1 rounded text-xs font-bold">Mark In Progress</button>
            <button onClick={() => setSelectedIds(new Set())} className="text-blue-200 text-xs ml-2">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-hidden border border-slate-100 dark:border-slate-700">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-700">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="px-6 py-4 text-left"><input type="checkbox" onChange={e => setSelectedIds(e.target.checked ? new Set(filtered.map(i => i.id)) : new Set())} /></th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Issue</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filtered.map((issue) => (
                <tr key={issue.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4"><input type="checkbox" checked={selectedIds.has(issue.id)} onChange={() => toggleSelect(issue.id)} /></td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-200">{issue.title}</div>
                    <div className="text-xs text-slate-400">{issue.zone}</div>
                  </td>
                  <td className="px-6 py-4">
                    {editingId === issue.id ? (
                      <div className="flex flex-col space-y-2 min-w-[200px]">
                         <select className="text-xs p-2 rounded border bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200" onChange={(e) => updateIssueStatus(issue.id, e.target.value as IssueStatus, note) || setEditingId(null)} defaultValue={issue.status}>
                           <option value="NEW">NEW</option>
                           <option value="ASSIGNED">ASSIGNED</option>
                           <option value="IN_PROGRESS">IN PROGRESS</option>
                           <option value="RESOLVED">RESOLVED</option>
                         </select>
                         <div className="flex flex-wrap gap-1">
                           {CANNED_RESPONSES.map(resp => (
                             <button key={resp} onClick={() => setNote(resp)} className="text-[9px] bg-slate-100 dark:bg-slate-600 px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-500 text-slate-600 dark:text-slate-300">{resp.substring(0, 15)}...</button>
                           ))}
                         </div>
                         <textarea placeholder="Note..." value={note} onChange={e => setNote(e.target.value)} className="text-xs p-2 border rounded bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white" />
                      </div>
                    ) : (
                      <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${issue.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{issue.status}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {editingId !== issue.id && <button onClick={() => setEditingId(issue.id)} className="text-blue-600 font-bold text-xs">Update</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Admin;
