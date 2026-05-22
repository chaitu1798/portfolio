import React, { useRef, useEffect } from 'react';

export const Terrain3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Handle resizing
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight || 350;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Mouse tracking
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      // Store normalized mouse coordinate (-1 to 1)
      mouseRef.current.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.targetY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      mouseRef.current.active = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.targetX = 0;
      mouseRef.current.targetY = 0;
      mouseRef.current.active = false;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    // Grid configuration
    const cols = 28;
    const rows = 28;
    const spacing = 16;
    const cameraFov = 350;

    // Rotation angles for camera perspective (looking slightly down and tilted)
    const angleX = 55 * (Math.PI / 180); // Tilt forward
    const angleZ = 45 * (Math.PI / 180); // Rotate sideways

    // Main animation loop
    const render = () => {
      time += 0.015;

      // Smooth mouse interpolation (ease-out effect)
      const mouse = mouseRef.current;
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Centering offset
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 + 30;

      // Calculate projected 2D coordinates for the grid
      const points2D: { x: number; y: number; heightRatio: number }[][] = [];

      for (let r = 0; r < rows; r++) {
        points2D[r] = [];
        for (let c = 0; c < cols; c++) {
          // Centered grid coordinate (X, Z)
          const gx = (c - cols / 2) * spacing;
          const gz = (r - rows / 2) * spacing;

          // Compute distance from center of grid
          const dist = Math.sqrt(gx * gx + gz * gz) * 0.018;

          // Wave equation: dynamic sin waves + ripple centered near mouse if active
          let wave = Math.sin(dist * 3 - time * 2) * Math.cos(dist * 1.5 - time) * 12;

          // Apply mouse interaction morphing height
          if (mouse.active || Math.abs(mouse.x) > 0.01 || Math.abs(mouse.y) > 0.01) {
            // Compute distance from cursor projected location in grid coordinates
            const mx = mouse.x * (cols / 2) * spacing;
            const mz = mouse.y * (rows / 2) * spacing;
            const cursorDist = Math.sqrt((gx - mx) * (gx - mx) + (gz - mz) * (gz - mz));
            const mouseRipple = Math.exp(-cursorDist * 0.015) * 35 * Math.sin(cursorDist * 0.1 - time * 4);
            wave += mouseRipple;
          }

          const gy = wave; // Y height coordinate

          // 3D rotation projection math
          // Rotate around Z axis (sideways rotation)
          const zRotX = gx * Math.cos(angleZ) - gz * Math.sin(angleZ);
          const zRotZ = gx * Math.sin(angleZ) + gz * Math.cos(angleZ);

          // Rotate around X axis (forward tilt)
          const rotatedX = zRotX;
          const rotatedY = gy * Math.cos(angleX) - zRotZ * Math.sin(angleX);
          const rotatedZ = gy * Math.sin(angleX) + zRotZ * Math.cos(angleX);

          // Perspective scaling
          const scale = cameraFov / (cameraFov + rotatedZ + 200);
          const sx = cx + rotatedX * scale * 1.1;
          const sy = cy + rotatedY * scale * 0.95;

          // Store grid projection
          points2D[r][c] = { 
            x: sx, 
            y: sy,
            heightRatio: (gy + 35) / 70 // Normalized ratio for color opacity
          };
        }
      }

      // Draw grid lines
      ctx.lineWidth = 1;
      
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const p = points2D[r][c];

          // Draw row line (connect column elements)
          if (c < cols - 1) {
            const nextP = points2D[r][c + 1];
            const avgHeight = (p.heightRatio + nextP.heightRatio) / 2;
            
            // Glowing orange line styling (opacity varies by height to emphasize topography)
            ctx.strokeStyle = `rgba(248, 109, 9, ${0.12 + avgHeight * 0.42})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(nextP.x, nextP.y);
            ctx.stroke();
          }

          // Draw col line (connect row elements)
          if (r < rows - 1) {
            const nextP = points2D[r + 1][c];
            const avgHeight = (p.heightRatio + nextP.heightRatio) / 2;
            
            // Glowing golden amber line styling
            ctx.strokeStyle = `rgba(239, 166, 73, ${0.08 + avgHeight * 0.35})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(nextP.x, nextP.y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    // Clean up listeners
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      style={{ 
        display: 'block', 
        width: '100%', 
        height: '100%',
        minHeight: '350px',
        background: 'transparent',
        borderRadius: '12px'
      }} 
    />
  );
};

export default Terrain3D;
