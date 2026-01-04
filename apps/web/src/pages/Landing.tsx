import React from "react";
import { Link } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { Heart, Sparkles, Shield, Rocket, ArrowRight, Check } from "lucide-react";
import Logo from "../components/Logo";
import FloatingBackground from "../components/FloatingBackground";
import { useSpring, animated, config } from "@react-spring/web";

const Landing: React.FC = () => {
    const fadeIn = useSpring({
        from: { opacity: 0, transform: 'translateY(20px)' },
        to: { opacity: 1, transform: 'translateY(0)' },
        config: config.molasses,
    });

    const float = useSpring({
        from: { transform: 'translateY(0px)' },
        to: async (next) => {
            while (true) {
                await next({ transform: 'translateY(-20px)' });
                await next({ transform: 'translateY(0px)' });
            }
        },
        config: { duration: 3000 },
    });

    return (
        <div className="min-h-screen bg-black text-white relative overflow-hidden">
            {/* Interactive Icon Background */}
            <FloatingBackground />
            
            {/* Immersive Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-pink-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-violet-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
                <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-blue-500/10 rounded-full blur-[100px]" />
                
                {/* Grid Overlay */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-30 mix-blend-overlay" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black" />
            </div>

            {/* Navigation Header */}
            <header className="relative z-10 p-6 md:px-12 flex justify-between items-center bg-black/50 backdrop-blur-md border-b border-white/5">
                <Logo showText />
                <div className="flex items-center gap-6">
                    <Link to="/login" className="hidden md:block text-sm font-bold text-gray-400 hover:text-white transition-colors">
                        Sign In
                    </Link>
                    <Link to="/register" className="bg-white text-black px-6 py-2.5 rounded-full font-bold text-sm shadow-xl hover:scale-105 active:scale-95 transition-all">
                        Get Started
                    </Link>
                </div>
            </header>

            <main className="relative z-10">
                {/* Hero Section */}
                <section className="pt-20 pb-32 px-6 md:px-12 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
                    <animated.div style={fadeIn} className="flex-1 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-8 backdrop-blur-sm">
                            <Sparkles size={16} className="text-yellow-400" />
                            <span className="text-xs font-bold tracking-widest uppercase text-gray-300">Next-gen dating experience</span>
                        </div>
                        <h1 className="text-4xl sm:text-5xl md:text-8xl font-black leading-[1.1] md:leading-[0.9] tracking-tighter mb-8">
                            FIND YOUR <br />
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-violet-500 to-blue-500 animate-gradient-x">
                                PERFECT
                            </span> <br />
                            CONNECTION.
                        </h1>
                        <p className="text-xl text-gray-400 max-w-xl mb-12 leading-relaxed">
                            A premium space designed for meaningful interactions. 
                            Experience dating through the lens of pure aesthetics and 
                            verified connections.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
                            <Link to="/register" className="w-full sm:w-auto px-6 sm:px-10 py-4 sm:py-5 bg-gradient-to-r from-pink-500 to-violet-600 rounded-2xl text-lg font-bold shadow-2xl shadow-pink-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3">
                                Create Account
                                <ArrowRight size={20} />
                            </Link>
                            <div className="flex -space-x-3">
                                {[1,2,3,4].map(i => (
                                    <div key={i} className="w-12 h-12 rounded-full border-4 border-black overflow-hidden bg-gray-800">
                                        <img src={`https://i.pravatar.cc/150?u=${i+10}`} alt="user" />
                                    </div>
                                ))}
                                <div className="w-12 h-12 rounded-full border-4 border-black bg-white/10 backdrop-blur-md flex items-center justify-center text-[10px] font-bold">
                                    +2K
                                </div>
                            </div>
                        </div>
                    </animated.div>

                    <div className="flex-1 relative">
                        <animated.div style={float} className="relative z-10 w-full max-w-sm mx-auto">
                            <GlassCard className="p-0 overflow-hidden rounded-[3rem] shadow-[0_0_50px_rgba(219,39,119,0.3)] border-white/20">
                                <div className="aspect-[3/4] relative">
                                    <img 
                                        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&h=800&fit=crop" 
                                        alt="featured profile" 
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                                    <div className="absolute bottom-8 left-8 right-8 text-white">
                                        <h3 className="text-3xl font-bold flex items-center gap-2">
                                            Jessica, 24
                                            <div className="w-3 h-3 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                                        </h3>
                                        <p className="text-gray-300 mt-2 line-clamp-2">Always looking for new adventures and someone to share a laugh with. Let's explore!</p>
                                    </div>
                                </div>
                            </GlassCard>
                            
                            {/* Decorative elements */}
                            <div className="absolute -top-6 -right-6 md:-top-10 md:-right-10 p-3 md:p-4 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl animate-bounce-slow">
                                <Heart className="text-pink-500 fill-pink-500" size={28} />
                            </div>
                            <div className="absolute -bottom-4 -left-6 md:-bottom-6 md:-left-12 px-4 md:px-6 py-3 md:py-4 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl flex items-center gap-2 md:gap-3">
                                <div className="w-10 h-10 rounded-full bg-violet-500 flex items-center justify-center">
                                    <Sparkles size={20} />
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">New Match</p>
                                    <p className="text-sm font-bold">It's a Connection!</p>
                                </div>
                            </div>
                        </animated.div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-32 px-6 bg-white/[0.02]">
                    <div className="max-w-7xl mx-auto text-center mb-20">
                        <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">Why Datify?</h2>
                        <p className="text-xl text-gray-400">Experience a platform built on trust and visual excellence.</p>
                    </div>

                    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <Shield className="text-blue-500" />,
                                title: "Verified Profiles",
                                desc: "No bots, just real people with advanced identity verification processes."
                            },
                            {
                                icon: <Sparkles className="text-yellow-500" />,
                                title: "Premium Experience",
                                desc: "A sleek, distraction-free UI designed to highlight the best matches."
                            },
                            {
                                icon: <Rocket className="text-purple-500" />,
                                title: "AI-Powered",
                                desc: "Our smart algorithm finds connections based on values, not just photos."
                            }
                        ].map((feat, i) => (
                            <GlassCard key={i} className="p-6 md:p-10 hover:bg-white/5 transition-colors border-white/5">
                                <div className="bg-white/5 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 border border-white/10">
                                    {feat.icon}
                                </div>
                                <h3 className="text-2xl font-bold mb-4">{feat.title}</h3>
                                <p className="text-gray-400 leading-relaxed">{feat.desc}</p>
                            </GlassCard>
                        ))}
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-40 px-6 text-center">
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-4xl md:text-7xl font-black mb-10 tracking-tighter">
                            READY TO FIND YOUR <br />
                            <span className="text-pink-500 underline decoration-violet-500/50 underline-offset-8 italic">MATCH?</span>
                        </h2>
                        <Link to="/register" className="inline-block px-16 py-6 bg-white text-black text-xl font-bold rounded-[2rem] hover:scale-105 active:scale-95 transition-all shadow-[0_20px_50px_rgba(255,255,255,0.2)]">
                            Start Journey Now
                        </Link>
                        <p className="mt-8 text-gray-500 font-medium">Free to join. Unlimited possibilities.</p>
                    </div>
                </section>
            </main>

            <footer className="relative z-10 p-12 border-t border-white/5 bg-black">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                    <Logo size={20} showText className="opacity-70" />
                    <div className="flex gap-8 text-sm text-gray-500 font-medium">
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-white transition-colors">Safety Tips</a>
                        <a href="#" className="hover:text-white transition-colors">Support</a>
                    </div>
                    <div className="text-sm text-gray-600">
                        © 2026 Datify Inc. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
