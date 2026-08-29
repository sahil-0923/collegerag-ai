import React from 'react';

export const Card = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`glass-card rounded-2xl border border-slate-800/80 p-5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
