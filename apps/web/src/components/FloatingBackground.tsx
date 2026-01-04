import React, { useState, useEffect, useRef } from 'react';
import { useSprings, animated, to, useSpring } from '@react-spring/web';
import { Heart, Sparkles, CupSoda, Utensils, Coffee, MessageCircle, Music } from 'lucide-react';

const ICONS = [Heart, Sparkles, CupSoda, Utensils, Coffee, MessageCircle, Music];

const FloatingBackground: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    // 1. Mouse Tracking Spring
    const [{ mousePos }, mouseApi] = useSpring(() => ({
        mousePos: [0, 0],
        config: { mass: 2, tension: 150, friction: 30 }
    }));

    // 2. Initial Icons Setup
    const [iconsData] = useState(() => 
        Array.from({ length: 25 }, (_, i) => ({
            id: i,
            Icon: ICONS[i % ICONS.length],
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: Math.random() * 20 + 20,
            opacity: Math.random() * 0.15 + 0.1,
            color: i % 2 === 0 ? '#ff007f' : '#bc13fe'
        }))
    );

    // 3. Constant Drift Springs
    const driftSprings = useSprings(
        iconsData.length,
        iconsData.map(() => ({
            from: { dx: 0, dy: 0, dr: 0 },
            to: async (next: any) => {
                while (true) {
                    try {
                        await next({
                            dx: Math.random() * 60 - 30,
                            dy: Math.random() * 60 - 30,
                            dr: Math.random() * 90 - 45,
                            config: { duration: 6000 + Math.random() * 6000 }
                        });
                    } catch { break; }
                }
            },
        }))
    );

    // 4. Update Mouse Position
    useEffect(() => {
        const handleMove = (e: MouseEvent) => {
            if (containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                mouseApi.start({ mousePos: [e.clientX - rect.left, e.clientY - rect.top] });
            }
        };
        window.addEventListener('mousemove', handleMove);
        return () => window.removeEventListener('mousemove', handleMove);
    }, [mouseApi]);

    return (
        <div ref={containerRef} className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
            {driftSprings.map((style, i) => {
                const data = iconsData[i];
                const IconComponent = data.Icon;
                
                return (
                    <animated.div
                        key={data.id}
                        style={{
                            position: 'absolute',
                            left: `${data.x}%`,
                            top: `${data.y}%`,
                            opacity: data.opacity,
                            color: data.color,
                            // High-performance interpolation combining drift + mouse repulsion
                            transform: to([style.dx, style.dy, style.dr, mousePos], (dx, dy, dr, mPos: any) => {
                                if (!containerRef.current) return `translate3d(${dx}px, ${dy}px, 0) rotate(${dr}deg)`;
                                
                                const [mx, my] = mPos;
                                const rect = containerRef.current.getBoundingClientRect();
                                const iconX = (data.x / 100) * rect.width + dx;
                                const iconY = (data.y / 100) * rect.height + dy;
                                
                                const distDx = mx - iconX;
                                const distDy = my - iconY;
                                const distance = Math.sqrt(distDx * distDx + distDy * distDy);
                                
                                // Repulsion Physics
                                const maxDist = 250;
                                let repulsionX = 0;
                                let repulsionY = 0;
                                let extraScale = 1;
                                
                                if (distance < maxDist) {
                                    const power = (1 - distance / maxDist);
                                    repulsionX = -distDx * power * 0.4;
                                    repulsionY = -distDy * power * 0.4;
                                    extraScale = 1 + (power * 0.3);
                                }
                                
                                return `translate3d(${dx + repulsionX}px, ${dy + repulsionY}px, 0) rotate(${dr}deg) scale(${extraScale})`;
                            }),
                            filter: `drop-shadow(0 0 10px ${data.color})`,
                        }}
                    >
                        <IconComponent size={data.size} style={{ fill: 'currentColor' }} />
                    </animated.div>
                );
            })}
        </div>
    );
};

export default FloatingBackground;
