"use client";
import React, { useState, useEffect } from "react";
import { cn } from "../../lib/utils";

interface StarsBackgroundProps {
    starDensity?: number;
    allStarsTwinkle?: boolean;
    twinkleProbability?: number;
    minTwinkleSpeed?: number;
    maxTwinkleSpeed?: number;
    className?: string;
}

export const StarsBackground: React.FC<StarsBackgroundProps> = ({
    starDensity = 0.00015,
    allStarsTwinkle = true,
    twinkleProbability = 0.7,
    minTwinkleSpeed = 0.5,
    maxTwinkleSpeed = 1,
    className,
}) => {
    const [stars, setStars] = useState<
        {
            x: number;
            y: number;
            radius: number;
            opacity: number;
            twinkleSpeed: number | null;
        }[]
    >([]);

    useEffect(() => {
        const updateStars = () => {
            if (typeof window !== "undefined") {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                if (!ctx) return;

                const { innerWidth: width, innerHeight: height } = window;
                const starCount = Math.floor(width * height * starDensity);

                const newStars = new Array(starCount).fill(0).map(() => ({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    radius: Math.random() * 0.5 + 0.5,
                    opacity: Math.random() * 0.5 + 0.5,
                    twinkleSpeed:
                        allStarsTwinkle || Math.random() < twinkleProbability
                            ? Math.random() * (maxTwinkleSpeed - minTwinkleSpeed) +
                            minTwinkleSpeed
                            : null,
                }));

                setStars(newStars);
            }
        };

        updateStars();

        const handleResize = () => {
            updateStars();
        };

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, [
        starDensity,
        allStarsTwinkle,
        twinkleProbability,
        minTwinkleSpeed,
        maxTwinkleSpeed,
    ]);

    return (
        <div
            className={cn("absolute inset-0 z-0", className)}
        >
            <svg className="w-full h-full">
                {stars.map((star, idx) => (
                    <circle
                        key={`star-${idx}`}
                        cx={star.x}
                        cy={star.y}
                        r={star.radius}
                        className="fill-white"
                        style={{
                            opacity: star.opacity,
                            animation: star.twinkleSpeed
                                ? `twinkle ${star.twinkleSpeed}s ease-in-out infinite`
                                : undefined,
                        }}
                    />
                ))}
            </svg>
            <style jsx>{`
        @keyframes twinkle {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
        </div>
    );
};
