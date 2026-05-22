import React, { useState, useRef } from 'react';
import type { MouseEvent } from 'react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number; // Maximum tilt angle in degrees
  scale?: number; // Hover scaling factor
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxTilt = 15,
  scale = 1.02
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transformStyle, setTransformStyle] = useState<string>('perspective(1500px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    // Mouse coordinates relative to the card element
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Offset from center, mapped between -0.5 and 0.5
    const xOffset = (mouseX / width) - 0.5;
    const yOffset = (mouseY / height) - 0.5;

    // Calculate rotation angles. Moving mouse to the right rotates around Y-axis (positive value).
    // Moving mouse down rotates around X-axis (negative value).
    const rotateY = xOffset * maxTilt;
    const rotateX = -yOffset * maxTilt;

    setTransformStyle(
      `perspective(1500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale}, ${scale}, ${scale})`
    );
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    // Smooth reset to origin
    setTransformStyle('perspective(1500px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  };

  return (
    <div
      ref={cardRef}
      className={`perspective-container ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        transition: isHovered ? 'none' : 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.3s ease',
        transform: transformStyle,
      }}
    >
      <div 
        className="tilt-element"
        style={{
          height: '100%',
          width: '100%',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default TiltCard;
