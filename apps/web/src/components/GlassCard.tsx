import React, { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  variant?: 'regular' | 'strong';
}

const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  variant = 'regular' 
}) => {
  const baseClasses = "rounded-2xl p-6 transition-all duration-300";
  const variantClasses = variant === 'strong' ? 'glass-strong' : 'glass';
  
  return (
    <div className={`${baseClasses} ${variantClasses} ${className}`}>
      {children}
    </div>
  );
};

export default GlassCard;
