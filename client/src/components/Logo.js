import React from 'react';

const Logo = ({ className = "", size = "medium" }) => {
  const sizeClasses = {
    small: "h-8 w-8",
    medium: "h-10 w-10",
    large: "h-12 w-12",
    xlarge: "h-16 w-16"
  };

  return (
    <div className={`${sizeClasses[size]} ${className}`}>
      <img 
        src="/logo.png" 
        alt="Hyper-Local Marketplace" 
        className="w-full h-full object-contain"
      />
    </div>
  );
};

export default Logo;
