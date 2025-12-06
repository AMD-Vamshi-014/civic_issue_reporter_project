
import React from 'react';

const Docs: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto py-10 space-y-8 bg-white dark:bg-slate-800 p-8 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm animate-fade-in-up">
      <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-4">Documentation</h1>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-blue-600 dark:text-blue-400">New Features (v2.0)</h2>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 dark:text-slate-300">
          <li><b>Dark Mode:</b> Fully supported dark theme for low-light usage.</li>
          <li><b>Image Compression:</b> Automatic client-side compression prevents storage limits.</li>
          <li><b>Zones:</b> Categorize issues by neighborhood (Downtown, North Side, etc.).</li>
          <li><b>Gamification:</b> Earn Badges (First Steps, Guardian) as you contribute.</li>
          <li><b>Comments:</b> Discuss issues directly on the detail page.</li>
          <li><b>Backup/Restore:</b> Export your data to JSON and restore it later.</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-blue-600 dark:text-blue-400">Technical Notes</h2>
        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-md border border-slate-200 dark:border-slate-700">
          <h3 className="font-semibold mb-2 text-slate-800 dark:text-slate-200">Data Persistence</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            This app runs entirely in your browser. Use the <b>Admin Panel &gt; Backup</b> button to save your data if you plan to clear your cache.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Docs;
