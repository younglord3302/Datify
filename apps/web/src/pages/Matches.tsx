import React from "react";
import { Link } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { MessageCircle, Heart, Lock } from "lucide-react";

interface Match {
  id: string;
  name: string;
  age: number;
  photo: string;
  lastActive: string;
  isNew?: boolean;
}

const Matches: React.FC = () => {
  const matches: Match[] = [
    {
      id: "2",
      name: "Alice",
      age: 25,
      photo: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop",
      lastActive: "2 min ago",
      isNew: true,
    },
    { 
      id: "3", 
      name: "Jessica", 
      age: 28, 
      photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop",
      lastActive: "1 hr ago",
      isNew: true,
    },
    { 
        id: "4", 
        name: "Emily", 
        age: 24, 
        photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop",
        lastActive: "Online"
    },
    {
        id: "5",
        name: "Sarah",
        age: 22,
        photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop",
        lastActive: "3 hrs ago"
    }
  ];

  const likesYou = [1, 2, 3, 4, 5, 6]; // Mock data identifiers

  return (
    <div className="p-4 md:p-8 pt-20 md:pt-10 pb-24 md:pb-10 max-w-6xl mx-auto animate-fadeIn">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Matches</h1>
        <div className="bg-white/10 px-4 py-1 rounded-full text-xs font-semibold text-pink-400 border border-pink-500/30">
            {matches.length} New Matches
        </div>
      </div>
      
      {/* Likes You Section (Gold Feature) */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center gap-2">
                <Heart className="fill-yellow-400 text-yellow-400" size={20} />
                Likes You
                <span className="bg-yellow-500/20 text-yellow-400 text-xs px-2 py-0.5 rounded-full ml-2 border border-yellow-500/30">99+</span>
            </h2>
            <button className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors uppercase font-bold tracking-wider">See All</button>
        </div>
        
        <GlassCard className="p-4 overflow-hidden relative group cursor-pointer border-yellow-500/20">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 to-orange-500/5 transition-opacity group-hover:opacity-100 opacity-50" />
            
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {likesYou.map((i) => (
                    <div key={i} className="flex-shrink-0 relative w-20 h-24 md:w-28 md:h-36 rounded-xl overflow-hidden bg-gray-800">
                        <img 
                            src={`https://source.unsplash.com/random/200x300?person&sig=${i}`} // Randomized distinct images
                            alt="Hidden"
                            className="w-full h-full object-cover blur-md opacity-60"
                        />
                         <div className="absolute inset-0 flex items-center justify-center">
                             <Lock size={20} className="text-yellow-400 drop-shadow-lg" />
                         </div>
                    </div>
                ))}
                 <div className="flex-shrink-0 w-20 h-24 md:w-28 md:h-36 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center justify-center text-center p-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mb-1">
                        <span className="text-black font-bold text-xs">+93</span>
                    </div>
                 </div>
            </div>
            
             <div className="mt-2 text-center">
                 <p className="text-yellow-200/80 text-sm font-medium">Upgrade to Gold to see who likes you</p>
             </div>
        </GlassCard>
      </div>

      {/* Your Matches Grid */}
      <div>
         <h2 className="text-xl font-bold text-white mb-4">Your Matches</h2>
         {matches.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {matches.map((match) => (
                <GlassCard key={match.id} className="p-0 flex flex-col group hover:bg-white/10 transition-colors cursor-pointer relative overflow-hidden h-64 md:h-80">
                    <div className="absolute inset-0">
                        <img
                            src={match.photo}
                            alt={match.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    </div>
                    
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                         {match.isNew && (
                            <span className="bg-pink-500 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full mb-2 inline-block shadow-lg shadow-pink-500/50">New</span>
                         )}
                        <h3 className="text-lg font-bold text-white shadow-black drop-shadow-md">
                        {match.name}, {match.age}
                        </h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-300 flex items-center gap-1">
                                {match.lastActive === 'Online' ? <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> : null}
                                {match.lastActive}
                            </span>
                            <Link
                                to={`/messages/${match.id}`}
                                className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white transition-all transform hover:scale-105 active:scale-95"
                            >
                                <MessageCircle size={18} />
                            </Link>
                        </div>
                    </div>
                </GlassCard>
                ))}
            </div>
         ) : (
            <div className="text-center py-20 text-gray-500">
                <p>No matches yet. Keep swiping!</p>
            </div>
         )}
      </div>
    </div>
  );
};

export default Matches;
