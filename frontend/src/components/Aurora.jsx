import { useEffect, useRef } from 'react';

export default function Aurora() {
    const light = useRef(null);

    useEffect(() => {
        const desktopMotion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
        const pointer = light.current;
        let frame = 0;
        let x = window.innerWidth / 2;
        let y = window.innerHeight / 3;
        let targetX = x;
        let targetY = y;

        function animate() {
            x += (targetX - x) * 0.08;
            y += (targetY - y) * 0.08;
            pointer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 1
                ? requestAnimationFrame(animate)
                : 0;
        }

        function move(event) {
            if (!desktopMotion.matches || event.pointerType !== 'mouse') return;
            targetX = event.clientX;
            targetY = event.clientY;
            if (!frame) frame = requestAnimationFrame(animate);
        }

        function reset() {
            if (desktopMotion.matches) return;
            cancelAnimationFrame(frame);
            frame = 0;
        }

        window.addEventListener('pointermove', move, { passive: true });
        desktopMotion.addEventListener('change', reset);
        return () => {
            window.removeEventListener('pointermove', move);
            desktopMotion.removeEventListener('change', reset);
            cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <div className="aurora" aria-hidden="true">
            <div className="aurora__ribbon" />
            <div className="aurora__stars" />
            <div className="aurora__pointer" ref={light} />
        </div>
    );
}
