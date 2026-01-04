import React from 'react';
import { Heart } from 'lucide-react';

interface LogoProps {
    size?: number;
    className?: string;
    showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = 32, className = "", showText = false }) => {
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <div className="relative group cursor-pointer">
                {/* Intense Neon Glow */}
                <div className="absolute inset-0 bg-gradient-to-tr from-pink-400 to-violet-500 rounded-xl blur-xl opacity-80 group-hover:opacity-100 transition-opacity animate-pulse-subtle" />
                <div className="absolute inset-[-4px] bg-pink-500/20 rounded-xl blur-md" />
                
                {/* Logo Container */}
                <div 
                    className="relative bg-gradient-to-tr from-pink-400 to-violet-500 rounded-xl flex items-center justify-center p-2 shadow-[0_0_20px_rgba(236,72,153,0.5)] border border-white/30"
                    style={{ width: size + 16, height: size + 16 }}
                >
                    <Heart 
                        className="text-white fill-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" 
                        size={size} 
                    />
                </div>
            </div>
            
            {showText && (
                <span className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-pink-200 to-gray-400 drop-shadow-[0_0_10px_rgba(236,72,153,0.3)]">
                    DATIFY
                </span>
            )}
        </div>
    );
};

export default Logo;
