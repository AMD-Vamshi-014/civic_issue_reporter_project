
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Issue, StatusHistory, Comment } from '../types';
import { getIssueById, supportIssue, hasSupported, incrementKarma, addComment } from '../services/dataService';
import { jsPDF } from 'jspdf';
import { ArrowLeft, MapPin, Calendar, ThumbsUp, FileText, Download, CheckCircle, Clock, User, Send, ShieldAlert } from 'lucide-react';
import { formatDateTime } from '../utils';

const IssueDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [issue, setIssue] = useState<Issue | undefined>(undefined);
  const [supported, setSupported] = useState(false);
  const [copied, setCopied] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');

  useEffect(() => {
    if (id) {
      const data = getIssueById(id);
      setIssue(data);
      setSupported(hasSupported(id));
    }
  }, [id]);

  const handleSupport = () => {
    if (id && supportIssue(id)) {
      setIssue(prev => prev ? { ...prev, supportCount: prev.supportCount + 1 } : undefined);
      setSupported(true);
      incrementKarma(1);
    }
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !commentAuthor.trim() || !issue) return;
    
    addComment(issue.id, newComment, commentAuthor);
    setIssue(getIssueById(issue.id)); // Reload to get comments
    setNewComment('');
  };

  const generatePDF = () => {
    if (!issue) return;
    const doc = new jsPDF();
    doc.setFontSize(20); doc.text("Civic Complaint Report", 20, 20);
    doc.setFontSize(12); doc.text(`Ref: ${issue.id}`, 20, 30);
    doc.text(`Subject: ${issue.title}`, 20, 45);
    doc.text(`Status: ${issue.status}`, 20, 55);
    doc.text(`Zone: ${issue.zone}`, 20, 65);
    doc.text("Description:", 20, 80);
    doc.text(doc.splitTextToSize(issue.description, 170), 20, 86);
    doc.save(`complaint-${issue.id}.pdf`);
  };

  if (!issue) return <div className="p-10 text-center animate-pulse text-slate-500">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in-up pb-10">
      <Link to="/issues" className="inline-flex items-center text-slate-500 dark:text-slate-400 hover:text-blue-600 mb-4 transition-colors font-medium">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Issues
      </Link>

      <div className="bg-white dark:bg-slate-800 p-6 md:p-10 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800 rounded-full text-[10px] font-bold uppercase tracking-wider">
                {issue.category}
              </span>
              <span className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full text-[10px] font-bold uppercase tracking-wider">
                {issue.zone.replace('_', ' ')}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">{issue.title}</h1>
            <div className="flex flex-wrap items-center text-slate-500 dark:text-slate-400 gap-4 text-sm font-medium">
              <span className="flex items-center"><MapPin className="h-4 w-4 mr-1.5 opacity-75" /> {issue.landmark}</span>
              <span className="flex items-center"><Calendar className="h-4 w-4 mr-1.5 opacity-75" /> {new Date(issue.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          
          <div className="flex flex-col items-end space-y-3 min-w-[200px]">
             <span className={`px-4 py-2 rounded-lg text-sm font-bold border w-full text-center ${
               issue.status === 'RESOLVED' 
                 ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' 
                 : 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
            }`}>
              {issue.status.replace('_', ' ')}
            </span>
            <button
              onClick={handleSupport}
              disabled={supported}
              className={`flex items-center justify-center w-full px-4 py-2 rounded-lg font-bold text-sm transition-all duration-200 ${
                supported 
                ? 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-default border border-slate-200 dark:border-slate-600' 
                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/20'
              }`}
            >
              <ThumbsUp className="h-4 w-4 mr-2" />
              {supported ? 'Supported' : 'Support Issue'}
              <span className="ml-2 bg-black/10 px-2 py-0.5 rounded text-xs">{issue.supportCount}</span>
            </button>
          </div>
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none border-t border-slate-100 dark:border-slate-700 pt-6">
          <p className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed">{issue.description}</p>
        </div>

        {issue.photos.length > 0 && (
          <div className="mt-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Evidence</h3>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {issue.photos.map((photo, i) => (
                <img key={i} src={photo} className="h-48 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm cursor-pointer" onClick={() => window.open(photo, '_blank')} />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Discussion / Comments */}
        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
           <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Discussion</h3>
           <div className="space-y-6 mb-8 max-h-80 overflow-y-auto pr-2">
             {(issue.comments || []).length === 0 ? (
               <p className="text-slate-400 text-sm italic">No comments yet. Be the first!</p>
             ) : (
               issue.comments.map(c => (
                 <div key={c.id} className="flex space-x-3">
                   <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${c.isAdmin ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                     {c.authorName[0]}
                   </div>
                   <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg rounded-tl-none flex-grow">
                     <div className="flex justify-between items-baseline mb-1">
                       <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{c.authorName} {c.isAdmin && <ShieldAlert className="inline h-3 w-3 text-blue-500"/>}</span>
                       <span className="text-[10px] text-slate-400">{formatDateTime(c.createdAt)}</span>
                     </div>
                     <p className="text-sm text-slate-600 dark:text-slate-300">{c.text}</p>
                   </div>
                 </div>
               ))
             )}
           </div>
           
           <form onSubmit={handlePostComment} className="border-t border-slate-100 dark:border-slate-700 pt-4">
             <div className="mb-3">
               <input 
                 className="w-full text-sm p-2 rounded border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white mb-2" 
                 placeholder="Your Name"
                 value={commentAuthor}
                 onChange={e => setCommentAuthor(e.target.value)}
                 required
               />
               <textarea 
                 className="w-full text-sm p-2 rounded border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white"
                 placeholder="Add a comment or update..."
                 rows={2}
                 value={newComment}
                 onChange={e => setNewComment(e.target.value)}
                 required
               />
             </div>
             <button type="submit" className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center">
               <Send className="h-3 w-3 mr-1"/> Post Comment
             </button>
           </form>
        </div>

        {/* Tools */}
        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 h-fit">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Actions</h3>
          <div className="pt-4">
               <button onClick={generatePDF} className="w-full flex items-center justify-center px-4 py-3 border border-slate-200 dark:border-slate-600 shadow-sm text-sm font-bold rounded-xl text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 transition-all">
                <Download className="h-4 w-4 mr-2" /> Download Official PDF
              </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueDetail;
