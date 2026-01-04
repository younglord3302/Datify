import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import GlassCard from "../components/GlassCard";
import { Bell, Lock, LogOut, ChevronRight, User, Shield } from "lucide-react";

const Settings: React.FC = () => {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState({
    notifications: {
        matches: true,
        messages: true,
        superLikes: false
    },
    privacy: "public",
    distance: 25,
    ageRange: [21, 35],
    showMe: "women"
  });

  const handleSave = () => {
    // TODO: Save settings
    console.log("Settings saved", settings);
  };

  return (
    <div className="p-6 md:p-10 pt-20 md:pt-10 pb-24 md:pb-10 max-w-3xl mx-auto text-white">
      <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-violet-500 mb-8">
        Settings
      </h1>

      <div className="space-y-6">
        
        {/* PREMIUM BANNER */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-600 p-6 text-white shadow-lg cursor-pointer hover:scale-[1.01] transition-transform">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Shield size={120} />
            </div>
            <div className="relative z-10">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <Shield className="fill-current" />
                    Datify Gold
                </h3>
                <p className="text-yellow-100 mt-1 mb-4 text-sm max-w-[80%]">Unlock see who likes you, unlimited swipes, and more!</p>
                <button className="bg-white text-yellow-600 px-6 py-2 rounded-full font-bold text-sm shadow-md">
                    Upgrade Now
                </button>
            </div>
        </div>

        {/* Account Info */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-pink-500 to-violet-500 flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-pink-500/30">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold">{user?.name}</h2>
              <p className="text-gray-400 text-sm">{user?.email}</p>
            </div>
            <button className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition">
              <ChevronRight className="text-gray-400" />
            </button>
          </div>
        </GlassCard>

        {/* DISCOVERY SETTINGS */}
        <GlassCard className="p-6 space-y-6">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Discovery Settings</h3>

            {/* Location */}
            <div>
                 <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-gray-200">Maximum Distance</span>
                    <span className="text-pink-400">{settings.distance}km</span>
                 </div>
                 <input 
                    type="range" 
                    min="1" 
                    max="100" 
                    value={settings.distance} 
                    onChange={(e) => setSettings({...settings, distance: parseInt(e.target.value)})}
                    className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                 />
            </div>

            {/* Age Range */}
            <div>
                 <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-gray-200">Age Range</span>
                    <span className="text-pink-400">{settings.ageRange[0]} - {settings.ageRange[1]}</span>
                 </div>
                 <div className="flex gap-4 items-center">
                    <input 
                        type="range" 
                        min="18" 
                        max="30" 
                        value={settings.ageRange[0]} 
                        onChange={(e) => setSettings({...settings, ageRange: [parseInt(e.target.value), settings.ageRange[1]]})}
                        className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                    />
                    <input 
                        type="range" 
                        min="31" 
                        max="100" 
                        value={settings.ageRange[1]} 
                        onChange={(e) => setSettings({...settings, ageRange: [settings.ageRange[0], parseInt(e.target.value)]})}
                        className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                    />
                 </div>
            </div>

            {/* Show Me */}
            <div className="flex items-center justify-between py-2">
                <span className="font-medium text-gray-200">Show Me</span>
                <select 
                    value={settings.showMe}
                    onChange={(e) => setSettings({...settings, showMe: e.target.value})}
                    className="bg-black/20 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-gray-200 focus:outline-none focus:border-pink-500"
                >
                    <option value="women" className="bg-gray-900">Women</option>
                    <option value="men" className="bg-gray-900">Men</option>
                    <option value="everyone" className="bg-gray-900">Everyone</option>
                </select>
            </div>
        </GlassCard>

        {/* NOTIFICATIONS */}
        <GlassCard className="p-6 space-y-4">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Notifications</h3>
          
          {[
              { label: "New Matches", key: "notifications.matches" },
              { label: "New Messages", key: "notifications.messages" },
              { label: "Super Likes", key: "notifications.superLikes" }
          ].map((item, idx) => (
            <div key={idx} className="flex items-center justify-between">
                <span className="font-medium text-gray-200">{item.label}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                <input 
                    type="checkbox" 
                    checked={true} // Mock state
                    className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-500"></div>
                </label>
            </div>
          ))}
        </GlassCard>

        {/* LEGAL & DANGER */}
        <div className="space-y-3">
             <button className="w-full p-4 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-between text-gray-300 transition">
                 <span className="font-medium">Help & Support</span>
                 <ChevronRight size={18} />
             </button>
             <button className="w-full p-4 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-between text-gray-300 transition">
                 <span className="font-medium">Privacy Policy</span>
                 <ChevronRight size={18} />
             </button>
             <button
                onClick={logout}
                className="w-full p-4 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center gap-2 text-white font-bold transition mt-6"
                >
                <LogOut size={20} />
                Sign Out
            </button>

            <div className="pt-8 text-center">
                 <button className="text-xs text-red-500/70 hover:text-red-500 font-medium uppercase tracking-wider">
                     Delete Account
                 </button>
                 <p className="text-[10px] text-gray-600 mt-4">Version 1.0.0 (Build 2024.1)</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
