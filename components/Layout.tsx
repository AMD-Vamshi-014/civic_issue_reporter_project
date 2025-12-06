
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, AlertCircle, Award, Sun, Moon, Shield, Trophy } from 'lucide-react';
import { getUserStats } from '../services/dataService';
import { UserStats, Badge } from '../types';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userStats, setUserStats] = useState<UserStats>(getUserStats());
  const [showTrophyCase, setShowTrophyCase] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Theme Init
    if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }

    const handleUpdate = () => setUserStats(getUserStats());
    window.addEventListener('karma-updated', handleUpdate);
    return () => window.removeEventListener('karma-updated', handleUpdate);
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  const isActive = (path: string) => {
    return location.pathname === path ? "bg-white/10 text-white shadow-sm" : "text-blue-100 hover:bg-white/10 hover:text-white";
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Report", path: "/report" },
    { name: "Issues", path: "/issues" },
    { name: "Admin", path: "/admin" },
    { name: "Docs", path: "/docs" },
  ];

  const getRankColor = (rank: string) => {
    switch (rank) {
      case 'Guardian': return 'bg-yellow-400 text-yellow-900 shadow-yellow-200';
      case 'Ranger': return 'bg-orange-300 text-orange-900 shadow-orange-200';
      case 'Scout': return 'bg-green-300 text-green-900 shadow-green-200';
      default: return 'bg-blue-600 text-blue-100 shadow-blue-800 border border-blue-500';
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-300">
      <header className="bg-gradient-to-r from-blue-800 to-blue-700 dark:from-slate-900 dark:to-slate-800 text-white sticky top-0 z-50 shadow-lg shadow-blue-900/10 dark:shadow-slate-900/50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2 font-bold text-xl tracking-tight group">
              <div className="p-1.5 bg-white/10 rounded-lg group-hover:bg-white/20 transition-all duration-300">
                <AlertCircle className="h-6 w-6" />
              </div>
              <span>CivicVoice</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center space-x-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${isActive(link.path)}`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="h-6 w-px bg-white/20 mx-2"></div>

              {/* Theme Toggle */}
              <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              
              {/* Gamification Badge */}
              <button 
                onClick={() => setShowTrophyCase(true)}
                className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold ml-2 shadow-sm transition-transform hover:scale-105 cursor-pointer ${getRankColor(userStats.rank)}`}
              >
                <Award className="h-4 w-4" />
                <span>{userStats.rank}</span>
                <span className="opacity-75 pl-1 border-l border-black/10 ml-1"> {userStats.karma} pts</span>
              </button>
            </nav>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center space-x-3">
              <button onClick={toggleTheme} className="p-1.5 rounded-full hover:bg-white/10 transition-colors">
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-bold ${getRankColor(userStats.rank)}`}>
                <Award className="h-3 w-3" />
                <span>{userStats.karma}</span>
              </div>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-md hover:bg-white/10 focus:outline-none transition-colors"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="md:hidden bg-blue-900/95 dark:bg-slate-900/95 backdrop-blur-sm px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-white/10 absolute w-full shadow-xl">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium ${isActive(link.path)}`}
              >
                {link.name}
              </Link>
            ))}
            <button 
              onClick={() => { setShowTrophyCase(true); setIsMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-blue-100 hover:bg-white/10 hover:text-white"
            >
              My Achievements
            </button>
          </div>
        )}
      </header>

      <main className="flex-grow container mx-auto px-4 py-8 animate-fade-in-up">
        {children}
      </main>

      <footer className="bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 py-10 border-t border-slate-200 dark:border-slate-700 mt-auto transition-colors">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4 text-blue-600 dark:text-blue-400">
             <AlertCircle className="h-5 w-5" />
             <span className="font-bold text-lg">CivicVoice</span>
          </div>
          <p className="mb-4 max-w-md mx-auto text-sm">Empowering citizens to build better communities through transparent reporting and collective action.</p>
          <div className="text-xs text-slate-400 dark:text-slate-500 pt-4 border-t border-slate-100 dark:border-slate-700 w-full max-w-xs mx-auto">
            <p>Demo Application. Local Storage Only.</p>
            <p>&copy; {new Date().getFullYear()} CivicVoice Project.</p>
          </div>
        </div>
      </footer>

      {/* Trophy Case Modal */}
      {showTrophyCase && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in-up">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center">
              <Trophy className="h-12 w-12 mx-auto mb-2 text-yellow-300" />
              <h2 className="text-2xl font-bold">Your Achievements</h2>
              <p className="text-blue-100 text-sm">Rank: {userStats.rank} • Karma: {userStats.karma}</p>
            </div>
            <div className="p-6">
              <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Badges Earned</h3>
              {userStats.badges.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {userStats.badges.map(badge => (
                    <div key={badge.id} className="flex items-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-100 dark:border-slate-700">
                      <div className="h-10 w-10 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-full flex items-center justify-center mr-3">
                        <Award className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{badge.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">{badge.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                  <p>No badges yet. Start reporting to earn!</p>
                </div>
              )}
              <div className="mt-8 flex justify-end">
                <button 
                  onClick={() => setShowTrophyCase(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg text-slate-700 dark:text-slate-200 font-bold text-sm transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
