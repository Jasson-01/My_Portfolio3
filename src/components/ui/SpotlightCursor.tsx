"use client";

import { useEffect, useRef } from "react";

const useSpotlightEffect = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const spotlightPos = useRef({ x: 0, y: 0 });
    const targetPos = useRef({ x: 0, y: 0 });
    const animationFrame = useRef<number>(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        const lerp = (start: number, end: number, factor: number) => {
            return start + (end - start) * factor;
        };

        const handleMouseMove = (e: MouseEvent) => {
            targetPos.current = { x: e.clientX, y: e.clientY };
        };

        const render = () => {
            if (!canvas || !ctx) return;

            spotlightPos.current.x = lerp(spotlightPos.current.x, targetPos.current.x, 0.1);
            spotlightPos.current.y = lerp(spotlightPos.current.y, targetPos.current.y, 0.1);

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Create dark overlay
            ctx.fillStyle = "rgba(0, 0, 0, 0.0)"; // Transparent base, we only want the spotlight? 
            // Wait, the original code had 'rgba(0, 0, 0, 0.85)' which darkens the screen except the spotlight?
            // "Spotlight" usually implies darkening everything else.
            // But if user just wants a "cursor effect" like a glow, maybe they don't want a full overlay.
            // The provided code does: ctx.fillStyle = 'rgba(0, 0, 0, 0.85)'; ctx.fillRect...
            // Let's stick to the providing code logic but maybe less opaque if it's too dark?
            // The user wants "Spotlight Cursor".
            // Let's use 0.4 opacity for now so it's not too aggressive, or stick to the code.
            // Code says 0.85. I'll use 0.85 as per "Cusify" demo usually looks.

            // Actually, looking at the link "Spotlight Cursor", it usually highlights the area under cursor.
            // I will implement it as an overlay that darkens the rest.

            // ctx.fillStyle = "rgba(15, 23, 42, 0.4)"; // Matching slate-900 but transparent?
            // No, let's stick to the logic: destination-out to clear the hole.

            // 1. Fill screen with dark overlay
            // ctx.globalCompositeOperation = "source-over";
            // ctx.fillStyle = "rgba(0, 0, 0, 0.5)"; // Adjust opacity here
            // ctx.fillRect(0, 0, canvas.width, canvas.height);

            // 2. Cut out the hole
            //  ... logic in original code uses destination-out ...

            // BUT, if I put this on top of the website, it will darken it.
            // Is that what the user wants?
            // "Spotlight cursor" can also mean just a light following the cursor.
            // The snippet provided:
            // ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
            // ctx.globalCompositeOperation = 'destination-out';
            // So yes, it darkens the screen.

            // I will replicate the code provided.

            // Draw overlay
            ctx.globalCompositeOperation = "source-over";
            ctx.fillStyle = "rgba(10, 10, 10, 0.8)"; // Dark overlay
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Cut out spotlight
            const pulseScale = 1 + 0.05 * Math.sin((Date.now() / 2000) * Math.PI * 2);
            const currentSpotlightSize = 200 * pulseScale;

            const gradient = ctx.createRadialGradient(
                spotlightPos.current.x,
                spotlightPos.current.y,
                0,
                spotlightPos.current.x,
                spotlightPos.current.y,
                currentSpotlightSize
            );

            gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
            gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

            ctx.globalCompositeOperation = "destination-out";
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(spotlightPos.current.x, spotlightPos.current.y, currentSpotlightSize, 0, Math.PI * 2);
            ctx.fill();

            // Reset composite for next frame?
            ctx.globalCompositeOperation = "source-over";

            animationFrame.current = requestAnimationFrame(render);
        };

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);
        document.addEventListener("mousemove", handleMouseMove);
        render();

        return () => {
            window.removeEventListener("resize", resizeCanvas);
            document.removeEventListener("mousemove", handleMouseMove);
            cancelAnimationFrame(animationFrame.current);
        };
    }, []);

    return canvasRef;
};

export const SpotlightCursor = () => {
    const canvasRef = useSpotlightEffect();
    return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[50]" />;
};
