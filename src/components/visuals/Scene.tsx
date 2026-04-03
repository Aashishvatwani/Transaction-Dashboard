"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useIsMobile } from "@/hooks/useIsMobile";

export default function Scene() {
  const isMobile = useIsMobile(768);
  const [mounted, setMounted] = useState(false);
  const blob1Ref = useRef<HTMLDivElement>(null);
  const blob2Ref = useRef<HTMLDivElement>(null);
  const blob3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted || isMobile) return;
    const opts = { repeat: -1, yoyo: true, ease: "sine.inOut" };
    gsap.to(blob1Ref.current, { x: 150, y: 100, duration: 20, ...opts });
    gsap.to(blob2Ref.current, { x: -180, y: 160, duration: 25, ...opts });
    gsap.to(blob3Ref.current, { x: 120, y: -180, duration: 30, ...opts });
    return () => {
      [blob1Ref, blob2Ref, blob3Ref].forEach(r => r.current && gsap.killTweensOf(r.current));
    };
  }, [mounted, isMobile]);

  if (!mounted) return <div className="fixed inset-0 -z-10 bg-[#02020a]" />;

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      style={{
        // Static background image — extremely subtle, text remains fully readable
        backgroundImage: "url('/bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        // Dark overlay on top of the image to ensure readability
        backgroundColor: "#02020a",
      }}
    >
      {/* Dark overlay — lets the glow blobs show through while keeping text readable */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, rgba(2,2,10,0.80) 0%, rgba(3,3,16,0.72) 50%, rgba(2,2,10,0.82) 100%)",
        }}
      />

      {/* Animated blobs — only on desktop */}
      {!isMobile && (
        <div className="absolute inset-0" style={{ filter: "blur(100px)", opacity: 0.35 }}>
          <div ref={blob1Ref}
            className="absolute top-[-5%] left-[10%] w-[500px] h-[500px] rounded-full"
            style={{ background: "radial-gradient(circle, #4f46e5 0%, transparent 70%)" }} />
          <div ref={blob2Ref}
            className="absolute top-[40%] right-[5%] w-[420px] h-[420px] rounded-full"
            style={{ background: "radial-gradient(circle, #6d28d9 0%, transparent 70%)" }} />
          <div ref={blob3Ref}
            className="absolute bottom-[0%] left-[35%] w-[600px] h-[600px] rounded-full"
            style={{ background: "radial-gradient(circle, #1e3a8a 0%, transparent 70%)" }} />
        </div>
      )}

      {/* Grid overlay */}
      <div
        className="absolute inset-0 grid-bg"
        style={{ opacity: 0.6 }}
      />
    </div>
  );
}
