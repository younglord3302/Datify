import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { Heart, MessageCircle, User, Settings, Zap } from 'lucide-react';
import Logo from './Logo';

const Layout: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  // Navigation Items
  const navItems = [
    { path: '/', icon: Heart, label: 'Swipe' },
    { path: '/matches', icon: Zap, label: 'Matches' }, // Explicit matches tab
    { path: '/messages', icon: MessageCircle, label: 'Chat' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="min-h-screen bg-[conic-gradient(at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-purple-900 to-slate-900 text-white flex flex-col md:flex-row">
      
      {/* Desktop Sidebar (Hidden on Mobile) */}
      <aside className="hidden md:flex flex-col w-64 glass-strong h-screen fixed left-0 top-0 z-50 border-r border-white/10 p-6">
        <div className="mb-10 text-white">
          <Logo showText size={24} />
        </div>
        
        <nav className="space-y-2 flex-1">
          {navItems.map((item) => {
             const active = isActive(item.path);
             const Icon = item.icon;
             return (
               <Link 
                 key={item.path} 
                 to={item.path}
                 className={`flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${active ? 'bg-gradient-to-r from-pink-500/20 to-violet-500/20 border border-pink-500/30 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
               >
                 <Icon size={24} className={active ? 'text-pink-400' : ''} fill={active && item.path === '/' ? 'currentColor' : 'none'} />
                 <span className="font-medium text-lg">{item.label}</span>
               </Link>
             )
          })}
        </nav>

        <div className="mt-auto">
          <Link to="/settings" className="flex items-center gap-4 p-4 text-gray-400 hover:text-white transition-colors">
            <Settings size={24} />
            <span className="font-medium">Settings</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 w-full relative min-h-screen pb-20 md:pb-0 overflow-x-hidden">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav (Glassmorphism) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-20 glass-strong border-t border-white/10 z-50 px-6 flex items-center justify-between pb-2">
        {navItems.map((item) => {
             const active = isActive(item.path);
             const Icon = item.icon;
             return (
               <Link 
                 key={item.path} 
                 to={item.path}
                 className="relative flex flex-col items-center justify-center w-16 h-full"
               >
                 {active && (
                   <span className="absolute -top-3 w-12 h-1 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full blur-[2px]" />
                 )}
                 <div className={`transition-all duration-300 transform ${active ? '-translate-y-1 scale-110' : ''}`}>
                   <Icon 
                     size={28} 
                     className={active ? 'text-pink-400 drop-shadow-[0_0_10px_rgba(236,72,153,0.5)]' : 'text-gray-500'} 
                     fill={active && item.path === '/' ? 'currentColor' : 'none'}
                     strokeWidth={active ? 2.5 : 2}
                   />
                 </div>
               </Link>
             )
        })}
      </nav>
    </div>
  );
};

export default Layout;
