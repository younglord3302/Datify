import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { User, Camera, Heart, ChevronLeft, ChevronRight, Check } from "lucide-react";

const ProfileBuilder: React.FC = () => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState({
    age: "",
    gender: "",
    bio: "",
    job: "",
    company: "",
    school: "",
    height: "",
    interests: [] as string[],
    photos: [] as string[],
  });
  const navigate = useNavigate();

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const toggleInterest = (interest: string) => {
    if (profile.interests.includes(interest)) {
        setProfile({ ...profile, interests: profile.interests.filter(i => i !== interest) });
    } else {
        if (profile.interests.length < 5) {
            setProfile({ ...profile, interests: [...profile.interests, interest] });
        }
    }
  };

  const handleSubmit = () => {
    // TODO: Save profile
    navigate("/swipe");
  };

  const INTEREST_OPTIONS = ["Travel", "Hiking", "Coffee", "Gym", "Music", "Photography", "Reading", "Gaming", "Cooking", "Art", "Yoga", "Movies"];

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6 animate-fadeIn">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-tr from-pink-500 to-violet-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-pink-500/20">
                <User size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white">The Basics</h3>
              <p className="text-gray-400 text-sm">Let's start with who you are.</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Age</label>
                <input
                    type="number"
                    placeholder="25"
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors placeholder-gray-600"
                    value={profile.age}
                    onChange={(e) =>
                    setProfile({ ...profile, age: e.target.value })
                    }
                />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Height (cm)</label>
                    <input
                        type="number"
                        placeholder="175"
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors placeholder-gray-600"
                        value={profile.height}
                        onChange={(e) =>
                        setProfile({ ...profile, height: e.target.value })
                        }
                    />
                </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Gender</label>
              <select
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors appearance-none"
                value={profile.gender}
                onChange={(e) =>
                  setProfile({ ...profile, gender: e.target.value })
                }
              >
                <option value="" className="bg-gray-900">Select Gender</option>
                <option value="male" className="bg-gray-900">Male</option>
                <option value="female" className="bg-gray-900">Female</option>
                <option value="other" className="bg-gray-900">Other</option>
              </select>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6 animate-fadeIn">
             <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-tr from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/20">
                <Heart size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white">Your Vibe</h3>
              <p className="text-gray-400 text-sm">Tell us what makes you tick.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Bio</label>
              <textarea
                rows={3}
                placeholder="I love hiking and coffee..."
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors placeholder-gray-600 resize-none"
                value={profile.bio}
                onChange={(e) =>
                  setProfile({ ...profile, bio: e.target.value })
                }
              />
            </div>

            <div>
                 <label className="block text-sm font-medium text-gray-300 mb-2">Interests <span className="text-gray-500 text-xs">(Pick up to 5)</span></label>
                 <div className="flex flex-wrap gap-2">
                     {INTEREST_OPTIONS.map(interest => (
                         <button 
                            key={interest}
                            onClick={() => toggleInterest(interest)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                                profile.interests.includes(interest) 
                                    ? 'bg-pink-500 border-pink-500 text-white shadow-lg shadow-pink-500/25' 
                                    : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                            }`}
                         >
                             {interest}
                         </button>
                     ))}
                 </div>
            </div>
          </div>
        );
      case 3: // NEW STEP: Details
        return (
            <div className="space-y-6 animate-fadeIn">
               <div className="text-center mb-8">
                <div className="w-20 h-20 bg-gradient-to-tr from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/20">
                  <User size={32} className="text-white" />
                </div>
                <h3 className="text-xl font-bold text-white">Work & Education</h3>
                <p className="text-gray-400 text-sm">What do you do?</p>
              </div>
  
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Job Title</label>
                <input
                  type="text"
                  placeholder="Software Engineer"
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors placeholder-gray-600"
                  value={profile.job}
                  onChange={(e) =>
                    setProfile({ ...profile, job: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Company</label>
                <input
                  type="text"
                  placeholder="Google"
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors placeholder-gray-600"
                  value={profile.company}
                  onChange={(e) =>
                    setProfile({ ...profile, company: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">School</label>
                <input
                  type="text"
                  placeholder="Harvard University"
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors placeholder-gray-600"
                  value={profile.school}
                  onChange={(e) =>
                    setProfile({ ...profile, school: e.target.value })
                  }
                />
              </div>
            </div>
          );
      case 4:
        return (
          <div className="space-y-6 animate-fadeIn">
             <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-tr from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/20">
                <Camera size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white">Show Yourself</h3>
              <p className="text-gray-400 text-sm">Upload at least 2 photos.</p>
            </div>

             <div className="grid grid-cols-3 gap-3">
                 {[1, 2, 3, 4, 5, 6].map((i) => (
                     <div key={i} className="aspect-[2/3] bg-white/5 border-2 border-dashed border-white/10 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/10 hover:border-white/20 transition-colors group relative overflow-hidden">
                         {i === 1 ? (
                             <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=600&fit=crop" className="w-full h-full object-cover" />
                         ) : (
                             <div className="text-center group-hover:scale-110 transition-transform">
                                <Camera size={24} className="text-gray-500 mx-auto mb-1" />
                                <span className="text-[10px] text-gray-500 font-bold uppercase block">Add</span>
                             </div>
                         )}
                         {i === 1 && <div className="absolute bottom-2 right-2 bg-pink-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">MAIN</div>}
                     </div>
                 ))}
             </div>
             
             <p className="text-center text-xs text-gray-500 mt-2">
                 Drag and drop to reorder
             </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 pb-24 md:pb-4">
      <div className="w-full max-w-md">
        
        {/* Progress Bar */}
        <div className="flex gap-2 mb-8 px-2">
            {[1, 2, 3, 4].map((s) => (
                <div key={s} className={`h-1.5 rounded-full flex-1 transition-all duration-300 ${s <= step ? 'bg-gradient-to-r from-pink-500 to-violet-500' : 'bg-white/10'}`} />
            ))}
        </div>

        <GlassCard className="p-8 relative overflow-hidden">
           {/* Decorative background blur */}
           <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
           
           <div className="relative z-10">
              {renderStep()}

              <div className="mt-8 flex justify-between items-center">
                {step > 1 ? (
                  <button
                    onClick={prevStep}
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors font-medium px-4 py-2"
                  >
                    <ChevronLeft size={20} />
                    Back
                  </button>
                ) : (
                    <div></div> // Spacer
                )}
                
                {step < 4 ? (
                  <button
                    onClick={nextStep}
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 hover:scale-105 active:scale-95 text-white border border-white/10 px-6 py-2 rounded-full font-semibold transition-all shadow-lg"
                  >
                    Next
                    <ChevronRight size={20} />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-600 hover:to-violet-700 hover:scale-105 active:scale-95 text-white px-6 py-2 rounded-full font-bold transition-all shadow-lg shadow-pink-500/25"
                  >
                    Complete
                    <Check size={20} />
                  </button>
                )}
              </div>
           </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default ProfileBuilder;
