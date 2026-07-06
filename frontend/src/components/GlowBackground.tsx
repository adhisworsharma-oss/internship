'use client';

import React from 'react';

export default function GlowBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 select-none">
      {/* Glow Blob 1: Blue */}
      <div 
        className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full glow-spot-1 filter blur-[80px] animate-float opacity-70"
      />
      {/* Glow Blob 2: Purple */}
      <div 
        className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full glow-spot-2 filter blur-[100px] animate-float-delayed opacity-60"
      />
      {/* Glow Blob 3: Cyan */}
      <div 
        className="absolute top-[30%] right-[20%] w-[35vw] h-[35vw] rounded-full glow-spot-3 filter blur-[70px] animate-float opacity-50"
      />
    </div>
  );
}
