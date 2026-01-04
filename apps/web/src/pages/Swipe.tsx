import React, { useState, useMemo, useRef, useEffect } from "react";
import TinderCard from "react-tinder-card";
import { Heart, X, RotateCcw, Star, MapPin, Info } from "lucide-react";
import GlassCard from "../components/GlassCard";

interface Profile {
  id: string;
  name: string;
  age: number;
  bio: string;
  location: string;
  photos: string[];
  coordinates: { lat: number; lng: number };
  distance?: number;
}

const MOCK_PROFILES: Profile[] = [
    {
      id: "1",
      name: "Alice",
      age: 25,
      bio: "Love hiking and coffee ☕️. Looking for someone to explore the city with.",
      location: "New York, NY",
      photos: [
        "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=600&h=800&fit=crop",
      ],
      coordinates: { lat: 40.7128, lng: -74.0060 }
    },
    {
      id: "2",
      name: "Bob",
      age: 28,
      bio: "Tech enthusiast & startup founder 🚀. Always building something new.",
      location: "Brooklyn, NY",
      photos: [
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&h=800&fit=crop",
      ],
      coordinates: { lat: 40.6782, lng: -73.9442 } // Near NY
    },
    {
      id: "3",
      name: "Charlie",
      age: 26,
      bio: "Foodie, traveler, and adventure seeker 🌍. Let's get sushi!",
      location: "Jersey City, NJ",
      photos: [
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&h=800&fit=crop",
      ],
      coordinates: { lat: 40.7178, lng: -74.0431 } // Near NY
    },
    {
      id: "4",
      name: "Diana",
      age: 24,
      bio: "Artist and dreamer ✨. I love galleries and rainy days.",
      location: "London, UK",
      photos: [
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&h=800&fit=crop",
      ],
      coordinates: { lat: 51.5074, lng: -0.1278 } // Far
    },
    {
      id: "5",
      name: "Evan",
      age: 29,
      bio: "Musician 🎸 and dog lover. Let's go to a concert!",
      location: "Austin, TX",
      photos: [
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&h=800&fit=crop",
      ],
      coordinates: { lat: 30.2672, lng: -97.7431 } // Far
    },
    {
        id: "6",
        name: "Fiona",
        age: 23,
        bio: "Yoga instructor 🧘‍♀️. Good vibes only.",
        location: "Queens, NY",
        photos: [
          "https://images.unsplash.com/photo-1544005313-94ddf02866df2?w=600&h=800&fit=crop",
        ],
        coordinates: { lat: 40.7282, lng: -73.7949 } // Near NY
      },
      {
        id: "7",
        name: "George",
        age: 30,
        bio: "Chef 👨‍🍳. I can make the best pasta you've ever tasted.",
        location: "Rome, Italy",
        photos: [
          "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=600&h=800&fit=crop",
        ],
        coordinates: { lat: 41.9028, lng: 12.4964 } // Very Far
      },
      {
        id: "8",
        name: "Hannah",
        age: 27,
        bio: "Photographer 📸. Catching moments and chasing sunsets.",
        location: "Seattle, WA",
        photos: [
          "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&h=800&fit=crop",
        ],
        coordinates: { lat: 47.6062, lng: -122.3321 } // Far
      },
      {
        id: "9",
        name: "Ian",
        age: 25,
        bio: "Gamer and software engineer 💻. Player 2 ready?",
        location: "Toronto, Canada",
        photos: [
          "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&h=800&fit=crop",
        ],
        coordinates: { lat: 43.6532, lng: -79.3832 } // Far
      },
      {
        id: "10",
        name: "Julia",
        age: 22,
        bio: "Student and bookworm 📚. Let's study together.",
        location: "Manhattan, NY",
        photos: [
          "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&h=800&fit=crop",
        ],
        coordinates: { lat: 40.7831, lng: -73.9712 } // Near NY
      }
];

// Haversine formula to calculate distance in km
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return Math.round(d);
};

const deg2rad = (deg: number) => {
  return deg * (Math.PI / 180);
};

const Swipe: React.FC = () => {
  // Use New York as default fallback location if geolocation fails/denied
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number }>({ lat: 40.7128, lng: -74.0060 });
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1); // Wait for sort
  const [lastDirection, setLastDirection] = useState<string | null>(null);
  const [canSwipe, setCanSwipe] = useState(true);
  const [loading, setLoading] = useState(true);

  // Initialize and Sort
  useEffect(() => {
    // 1. Get User Location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userLoc = { lat: position.coords.latitude, lng: position.coords.longitude };
                setUserLocation(userLoc);
                processProfiles(userLoc);
            },
            (error) => {
                console.error("Geolocation error:", error);
                // Fallback to default NY
                processProfiles(userLocation);
            }
        );
    } else {
        // Geolocation not supported, use default
        processProfiles(userLocation);
    }
  }, []);

  const processProfiles = (uLoc: { lat: number; lng: number }) => {
    // 2. Calculate Distance
    const profilesWithDistance = MOCK_PROFILES.map(p => ({
        ...p,
        distance: calculateDistance(uLoc.lat, uLoc.lng, p.coordinates.lat, p.coordinates.lng)
    }));

    // 3. Sort by Distance (Ascending) -> Nearest First?
    // TinderCard stacks from bottom up, so the LAST element is the TOP card.
    // If we want Nearest First, we need the Nearest to be at the END of the array.
    // So we sort Descending by distance (Farthest -> Nearest code-wise implies Nearest is last).
    const sorted = profilesWithDistance.sort((a, b) => (b.distance || 0) - (a.distance || 0));

    setProfiles(sorted);
    setCurrentIndex(sorted.length - 1);
    setLoading(false);
  };
  
  // Ref creation needs to be safe for empty array initial render
  const childRefs = useMemo(
    () =>
      Array(profiles.length)
        .fill(0)
        .map(() => React.createRef<any>()),
    [profiles.length]
  );
  
  const updateCurrentIndex = (val: number) => {
    setCurrentIndex(val);
  };

  const swiped = (direction: string, nameToDelete: string, index: number) => {
    console.log("swiped " + direction + " on " + nameToDelete);
    setLastDirection(direction);
    updateCurrentIndex(index - 1);
    setCanSwipe(true);
  };

  const outOfFrame = (name: string, index: number) => {
    console.log(name + " left the screen!");
  };

  const swipe = async (dir: string) => {
    if (canSwipe && currentIndex >= 0 && currentIndex < profiles.length) {
      setCanSwipe(false); // Prevent double swipe
      await childRefs[currentIndex].current.swipe(dir); // Swipe the card!
    }
  };

  if (loading) {
      return (
        <div className="flex items-center justify-center p-4 h-full min-h-[calc(100vh-5rem)]">
             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
        </div>
      );
  }

  return (
    <div className="flex flex-col items-center justify-center p-4 h-full min-h-[calc(100vh-5rem)] relative overflow-hidden">
      
      {/* Card Wrapper */}
      <div className="relative w-full max-w-sm h-[600px] mb-8 z-10 flex items-center justify-center">
        {profiles.length > 0 && currentIndex >= 0 ? (
          profiles.map((profile, index) => (
            <TinderCard
              ref={childRefs[index]}
              key={profile.id}
              onSwipe={(dir) => swiped(dir, profile.name, index)}
              onCardLeftScreen={() => outOfFrame(profile.name, index)}
              preventSwipe={["up", "down"]}
              className="absolute inset-0 cursor-grab active:cursor-grabbing"
            >
              <div 
                className="relative h-full w-full rounded-3xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10 group bg-gray-900"
                style={{
                    // Small stack effect for aesthetic
                    display: index < currentIndex - 2 ? 'none' : 'block', 
                }}
              >
                <img
                  src={profile.photos[0]}
                  alt={`${profile.name}'s profile`}
                  className="w-full h-full object-cover pointer-events-none select-none"
                  loading={index === currentIndex ? "eager" : "lazy"}
                  draggable={false}
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90" />

                {/* Profile Info */}
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white select-none pointer-events-none">
                  <div className="flex items-end justify-between mb-3">
                    <div>
                      <h3 className="text-4xl font-extrabold tracking-tight mb-1 drop-shadow-lg">
                        {profile.name}, {profile.age}
                      </h3>
                      <div className="flex items-center text-gray-300 text-sm font-medium">
                        <MapPin size={14} className="mr-1 text-pink-500" />
                        {profile.distance !== undefined ? `${profile.distance} km away` : profile.location}
                      </div>
                    </div>
                    <div className="pointer-events-auto">
                        <button className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all border border-white/10">
                            <Info size={20} />
                        </button>
                    </div>
                  </div>
                  
                  <p className="text-gray-200 text-lg leading-relaxed line-clamp-2 mb-4 drop-shadow-md">
                    {profile.bio}
                  </p>
                  
                  {/* Tags example */}
                  <div className="flex flex-wrap gap-2">
                    {['Travel', 'Coffee', 'Music'].map(tag => (
                      <span key={tag} className="px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-xs font-semibold uppercase tracking-wider border border-white/5">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                 {/* No 'Last Direction' overlay inside the card here, 
                     as it's tricky to sync with the internal physics of the lib 
                     without passing props down. 
                     Typically you would use a 'Stamp' component controlled by state 
                     BUT the state is global 'lastDirection', so all cards would show it.
                     Fixed: removed per-card overlay for now or need sophisticated state. 
                 */}
              </div>
            </TinderCard>
          ))
        ) : (
          <GlassCard className="h-full w-full flex flex-col items-center justify-center text-center p-8 animate-fadeIn">
            <div className="w-24 h-24 bg-gradient-to-tr from-pink-500 to-violet-600 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-violet-500/20">
              <Star className="w-10 h-10 text-white animate-spin-slow" />
            </div>
            <h3 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-300 to-violet-300 mb-3">
              All Caught Up!
            </h3>
            <p className="text-gray-400 mb-8 max-w-xs text-lg">
              You've seen everyone nearby.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-white font-semibold transition-all hover:scale-105"
            >
              Refresh Profiles
            </button>
          </GlassCard>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-6 z-20">
        <button
          onClick={() => swipe("left")}
          disabled={!canSwipe || currentIndex < 0}
          className="group relative p-5 rounded-full transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 to-pink-600/20 rounded-full blur-xl group-hover:blur-2xl transition-all" />
          <div className="relative bg-black/40 backdrop-blur-xl border border-red-500/30 p-5 rounded-full group-hover:border-red-500/80 transition-colors">
            <X className="h-8 w-8 text-red-500 group-hover:text-red-400" strokeWidth={3} />
          </div>
        </button>

        <button
          onClick={() => swipe("up")}
          disabled={!canSwipe || currentIndex < 0}
          className="group relative p-4 rounded-full transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed -mt-8"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-xl group-hover:blur-2xl transition-all" />
          <div className="relative bg-black/40 backdrop-blur-xl border border-blue-400/30 p-4 rounded-full group-hover:border-blue-400/80 transition-colors">
             <Star className="h-6 w-6 text-blue-400 group-hover:text-blue-300 fill-blue-400/20" strokeWidth={3} />
          </div>
        </button>

        <button
          onClick={() => swipe("right")}
          disabled={!canSwipe || currentIndex < 0}
          className="group relative p-5 rounded-full transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
        >
           <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-emerald-600/20 rounded-full blur-xl group-hover:blur-2xl transition-all" />
           <div className="relative bg-black/40 backdrop-blur-xl border border-green-500/30 p-5 rounded-full group-hover:border-green-500/80 transition-colors">
            <Heart className="h-8 w-8 text-green-500 group-hover:text-green-400" strokeWidth={3} />
           </div>
        </button>
      </div>
      
      {/* Last Action Indicator (Optional) */}
      {lastDirection && (
          <div key={lastDirection} className="absolute top-20 text-white/50 text-sm font-bold uppercase tracking-widest animate-fadeOut pointer-events-none">
              {lastDirection === 'right' ? 'Liked!' : lastDirection === 'left' ? 'Nope' : 'Super Like!'}
          </div>
      )}

    </div>
  );
};

export default Swipe;
