
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { saveIssue, findPotentialDuplicates, incrementKarma } from '../services/dataService';
import { Issue, IssueCategory, IssueSeverity, IssueZone } from '../types';
import { compressImage } from '../utils';
import { Trash2, MapPin, Camera, AlertTriangle, ArrowRight } from 'lucide-react';

const DRAFT_KEY = 'civic_issue_draft';

const ReportIssue: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [duplicates, setDuplicates] = useState<Issue[]>([]);
  
  const [formData, setFormData] = useState<Partial<Issue>>({
    title: '',
    description: '',
    category: IssueCategory.POTHOLE,
    severity: IssueSeverity.LOW,
    zone: IssueZone.DOWNTOWN,
    landmark: '',
    latitude: undefined,
    longitude: undefined,
    photos: [],
    reporterName: '',
    reporterEmail: ''
  });

  useEffect(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      try {
        setFormData(JSON.parse(draft));
      } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
    const timer = setTimeout(() => {
      if ((formData.title?.length || 0) > 3) {
        setDuplicates(findPotentialDuplicates(formData.title || '', formData.description || ''));
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCompressing(true);
      try {
        const compressedBase64 = await compressImage(file);
        setFormData(prev => ({
          ...prev,
          photos: [...(prev.photos || []), compressedBase64]
        }));
      } catch (err) {
        alert("Error processing image.");
        console.error(err);
      } finally {
        setCompressing(false);
      }
    }
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData(prev => ({ ...prev, latitude: pos.coords.latitude, longitude: pos.coords.longitude }));
        setLoading(false);
      },
      () => { alert("Unable to retrieve location"); setLoading(false); }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.landmark) {
      alert("Please fill in required fields.");
      return;
    }

    const newIssue: Issue = {
      id: Date.now().toString(),
      title: formData.title!,
      description: formData.description!,
      category: formData.category as IssueCategory,
      severity: formData.severity as IssueSeverity,
      zone: formData.zone as IssueZone,
      landmark: formData.landmark!,
      latitude: formData.latitude,
      longitude: formData.longitude,
      status: 'NEW',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      photos: formData.photos || [],
      supportCount: 0,
      history: [],
      comments: [],
      reporterName: formData.reporterName,
      reporterEmail: formData.reporterEmail
    };

    saveIssue(newIssue);
    incrementKarma(10);
    localStorage.removeItem(DRAFT_KEY);
    navigate(`/issues/${newIssue.id}`);
  };

  const inputClasses = "w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm border p-3 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600";
  const labelClasses = "block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2";

  return (
    <div className="max-w-3xl mx-auto animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Report an Issue</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Help us fix the city, one report at a time.</p>
        </div>
        <button
          onClick={() => { localStorage.removeItem(DRAFT_KEY); setFormData({}); setDuplicates([]); }}
          className="text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-300 text-sm font-medium flex items-center px-3 py-1.5 rounded-md hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
        >
          <Trash2 className="h-4 w-4 mr-1.5" /> Clear Draft
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 shadow-sm rounded-2xl p-6 md:p-10 space-y-10 border border-slate-100 dark:border-slate-700">
        
        {duplicates.length > 0 && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 rounded-lg animate-fade-in-up">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 text-amber-500 mr-3 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-amber-800 dark:text-amber-200">Similar Reports Found</h3>
                <ul className="space-y-1 mt-2">
                  {duplicates.map(dup => (
                    <li key={dup.id} className="text-sm bg-white/50 dark:bg-black/20 p-2 rounded border border-amber-100 dark:border-amber-800/50">
                      <Link to={`/issues/${dup.id}`} target="_blank" className="text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center">
                        {dup.title} <ArrowRight className="h-3 w-3 ml-1" />
                      </Link> 
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center">
            <span className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 w-6 h-6 rounded-full inline-flex items-center justify-center text-xs mr-3">1</span>
            Issue Details
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClasses}>Title *</label>
              <input type="text" name="title" value={formData.title} onChange={handleChange} placeholder="e.g., Deep Pothole" className={inputClasses} required />
            </div>
            <div>
              <label className={labelClasses}>Category *</label>
              <select name="category" value={formData.category} onChange={handleChange} className={inputClasses}>
                {Object.values(IssueCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClasses}>Description *</label>
            <textarea name="description" rows={4} value={formData.description} onChange={handleChange} className={inputClasses} required />
          </div>

          <div>
            <label className={labelClasses}>Severity</label>
            <div className="flex flex-wrap gap-4">
              {Object.values(IssueSeverity).map(sev => (
                <label key={sev} className="relative cursor-pointer group">
                  <input type="radio" name="severity" value={sev} checked={formData.severity === sev} onChange={handleChange} className="peer sr-only" />
                  <div className={`px-4 py-2 rounded-full border text-sm font-medium transition-all peer-checked:ring-2 peer-checked:ring-offset-1 dark:peer-checked:ring-offset-slate-800 ${
                    sev === 'LOW' ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800 peer-checked:ring-emerald-500' :
                    sev === 'MEDIUM' ? 'border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800 peer-checked:ring-amber-500' :
                    'border-rose-200 bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-800 peer-checked:ring-rose-500'
                  } hover:scale-105`}>{sev}</div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center">
            <span className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 w-6 h-6 rounded-full inline-flex items-center justify-center text-xs mr-3">2</span>
            Location
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
               <label className={labelClasses}>Neighborhood Zone *</label>
               <select name="zone" value={formData.zone} onChange={handleChange} className={inputClasses}>
                  {Object.values(IssueZone).map(z => <option key={z} value={z}>{z.replace('_', ' ')}</option>)}
               </select>
            </div>
            <div>
              <label className={labelClasses}>Landmark *</label>
              <input type="text" name="landmark" value={formData.landmark} onChange={handleChange} className={inputClasses} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
             <div>
               <label className={labelClasses}>Latitude</label>
               <input type="number" name="latitude" value={formData.latitude || ''} readOnly className={`${inputClasses} opacity-50 cursor-not-allowed`} />
             </div>
             <div>
               <label className={labelClasses}>Longitude</label>
               <input type="number" name="longitude" value={formData.longitude || ''} readOnly className={`${inputClasses} opacity-50 cursor-not-allowed`} />
             </div>
          </div>
          <button type="button" onClick={handleGeolocation} disabled={loading} className="flex items-center justify-center px-5 py-2.5 border border-blue-200 dark:border-blue-800 text-sm font-medium rounded-lg text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 w-full md:w-auto transition-colors">
            {loading ? 'Locating...' : <><MapPin className="h-4 w-4 mr-2" /> Use My Current Location</>}
          </button>
        </div>

        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center">
            <span className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 w-6 h-6 rounded-full inline-flex items-center justify-center text-xs mr-3">3</span>
            Evidence
          </h2>
          
          <div>
            <label className={labelClasses}>Photos (Auto-compressed)</label>
            <div className="flex items-center space-x-4">
              <label className={`cursor-pointer inline-flex items-center px-4 py-2 border border-slate-300 dark:border-slate-600 shadow-sm text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors ${compressing ? 'opacity-50 cursor-wait' : ''}`}>
                <Camera className="h-4 w-4 mr-2" />
                {compressing ? 'Compressing...' : 'Upload Photo'}
                <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} disabled={compressing} />
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">{formData.photos?.length} photos added</span>
            </div>
            {formData.photos && formData.photos.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3 animate-fade-in-up">
                {formData.photos.map((p, idx) => (
                  <img key={idx} src={p} alt="Evidence" className="h-24 w-full object-cover rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm" />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-6">
          <button type="submit" className="w-full flex justify-center py-4 px-6 border border-transparent rounded-xl shadow-lg shadow-blue-600/20 text-base font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 transition-all hover:-translate-y-0.5">
            Submit Report
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportIssue;
