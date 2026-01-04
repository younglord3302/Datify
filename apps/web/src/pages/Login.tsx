import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import GlassCard from "../components/GlassCard";
import { ArrowRight, Mail, Lock } from "lucide-react";
import Logo from "../components/Logo";

const Login: React.FC = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const { login } = useAuth();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await login(email, password);
            navigate("/swipe");
        } catch (err: any) {
            setError(err.message || "Failed to sign in");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
             {/* Background Gradient Blob */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-gray-900 via-black to-gray-900 z-0">
                 <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-pink-500/20 rounded-full blur-[120px] animate-pulse-subtle" />
                 <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600/20 rounded-full blur-[120px] animate-pulse-subtle" />
            </div>

            <div className="w-full max-w-md z-10">
                <div className="text-center mb-10">
                    <div className="flex justify-center mb-4">
                        <Logo size={40} />
                    </div>
                    <h1 className="text-4xl font-extrabold text-white tracking-tight">DATIFY</h1>
                    <p className="text-gray-400 mt-2 text-lg">Find your perfect match today.</p>
                </div>

                <GlassCard className="p-8">
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg mb-4 text-sm text-center">
                            {error}
                        </div>
                    )}
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2 pl-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                <input 
                                    type="email" 
                                    placeholder="you@example.com"
                                    className="w-full bg-black/30 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-pink-500 transition-colors placeholder-gray-600"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2 pl-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                <input 
                                    type="password" 
                                    placeholder="••••••••"
                                    className="w-full bg-black/30 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-pink-500 transition-colors placeholder-gray-600"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center text-gray-400 cursor-pointer hover:text-gray-300">
                                <input type="checkbox" className="mr-2 rounded border-gray-600 bg-gray-800 text-pink-500 focus:ring-offset-0 focus:ring-0" />
                                Remember me
                            </label>
                            <a href="#" className="text-pink-400 hover:text-pink-300 font-medium transition-colors">Forgot password?</a>
                        </div>

                        <button 
                            type="submit"
                            className="w-full bg-gradient-to-r from-pink-500 to-violet-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-pink-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                            Sign In
                            <ArrowRight size={20} />
                        </button>
                    </form>
                </GlassCard>

                <p className="text-center text-gray-400 mt-8">
                    Don't have an account? <Link to="/register" className="text-white font-bold hover:underline decoration-pink-500 decoration-2 underline-offset-4">Sign Up</Link>
                </p>
            </div>
        </div>
    );
};

// Simple Heart Icon for Logo
const HeartIcon = () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z" fill="white" />
    </svg>
);

export default Login;
