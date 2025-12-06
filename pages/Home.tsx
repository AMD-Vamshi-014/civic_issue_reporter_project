
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getIssues, getAnalytics } from '../services/dataService';
import { Issue, AnalyticsData } from '../types';
import IssueCard from '../components/IssueCard';
import { Megaphone, CheckCircle, ClipboardList, ArrowRight, Activity } from 'lucide-react';

const Home: React.FC = () => {
  const [stats, setStats] = useState<AnalyticsData | null>(null);
  const [recentIssues, setRecentIssues] = useState<Issue[]>([]);

  useEffect(() => {
    setStats(getAnalytics());
    const all = getIssues();
    setRecentIssues(all.sort((a, b) => b.createdAt - a.createdAt).slice(0, 3));
  }, []);

  return (
    <div className="space-y-16 pb-10">
      {/* Hero Section */}
      <section className="text-center py-16 md:py-24 bg-white rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 animate-fade-in-up">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold tracking-wide uppercase mb-6 animate-fade-in-up animate-delay-100">
          <Activity className="h-3 w-3 mr-2" />
          Citizen Action Platform
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold text-slate-800 tracking-tight mb-6 animate-fade-in-up animate-delay-100">
          Fix Your Neighborhood <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Together.</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up animate-delay-200">
          Report potholes, broken streetlights, and other civic issues in seconds. 
          Track progress and amplify your voice with community support.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 animate-fade-in-up animate-delay-300">
          <Link
            to="/report"
            className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-semibold rounded-full text-white bg-blue-600 hover:bg-blue-700 md:text-lg transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 hover:-translate-y-1"
          >
            Report an Issue
          </Link>
          <Link
            to="/issues"
            className="inline-flex items-center justify-center px-8 py-4 border border-slate-200 text-base font-semibold rounded-full text-slate-700 bg-white hover:bg-slate-50 md:text-lg transition-all hover:border-slate-300 shadow-sm hover:shadow-md hover:-translate-y-1"
          >
            View Issues
          </Link>
        </div>
      </section>

      {/* Stats Section */}
      {stats && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up animate-delay-300">
          <div className="bg-white p-6 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 flex items-center space-x-5 transition-transform hover:scale-[1.02]">
            <div className="p-4 bg-blue-50 rounded-xl text-blue-600">
              <ClipboardList className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm text-slate-400 font-semibold uppercase tracking-wider">Total Issues</p>
              <p className="text-3xl font-extrabold text-slate-800">{stats.total}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 flex items-center space-x-5 transition-transform hover:scale-[1.02]">
            <div className="p-4 bg-emerald-50 rounded-xl text-emerald-600">
              <CheckCircle className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm text-slate-400 font-semibold uppercase tracking-wider">Resolved</p>
              <p className="text-3xl font-extrabold text-slate-800">{stats.resolved}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 flex items-center space-x-5 transition-transform hover:scale-[1.02]">
            <div className="p-4 bg-amber-50 rounded-xl text-amber-600">
              <Megaphone className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm text-slate-400 font-semibold uppercase tracking-wider">Open Reports</p>
              <p className="text-3xl font-extrabold text-slate-800">{stats.open}</p>
            </div>
          </div>
        </section>
      )}

      {/* Recent Issues */}
      <section className="animate-fade-in-up animate-delay-300">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Recent Reports</h2>
            <p className="text-slate-500 mt-1">Issues reported by your neighbors recently.</p>
          </div>
          <Link to="/issues" className="text-blue-600 hover:text-blue-800 font-semibold inline-flex items-center transition-colors group">
            View All <ArrowRight className="h-4 w-4 ml-1 transform group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        {recentIssues.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {recentIssues.map(issue => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
            <p className="text-slate-500">No issues reported yet. Be the first!</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
