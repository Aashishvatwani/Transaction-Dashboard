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

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || isMobile) return;

    // GSAP infinite complex looping for blobs
    const createAnimation = (el: HTMLDivElement | null, dur: number, xOff: number, yOff: number) => {
      if (!el) return;
      gsap.to(el, {
        x: `+=${xOff}`,
        y: `+=${yOff}`,
        rotation: "+=360",
        duration: dur,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    };

    createAnimation(blob1Ref.current, 25, 200, 150);
    createAnimation(blob2Ref.current, 30, -250, 200);
    createAnimation(blob3Ref.current, 35, 150, -250);

    return () => {
      if (blob1Ref.current) gsap.killTweensOf(blob1Ref.current);
      if (blob2Ref.current) gsap.killTweensOf(blob2Ref.current);
      if (blob3Ref.current) gsap.killTweensOf(blob3Ref.current);
    };
  }, [mounted, isMobile]);

  if (!mounted) {
    // Avoid hydration mismatch by rendering a safe default
    return <div className="fixed inset-0 -z-10 bg-[#050505]" />;
  }

  if (isMobile) {
    return (
      <div 
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{ background: "radial-gradient(at top left, #0a0a0a, #050505)" }}
      />
    );
  }

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-[#050505]">
      {/* Blurred blobs container */}
      <div className="absolute inset-0 filter blur-[100px] opacity-40">
        <div 
          ref={blob1Ref}
          className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-[#00e5ff] mix-blend-screen"
        />
        <div 
          ref={blob2Ref}
          className="absolute top-1/2 right-1/4 w-[500px] h-[500px] rounded-full bg-[#8b00ff] mix-blend-screen"
        />
        <div 
          ref={blob3Ref}
          className="absolute bottom-1/4 left-1/2 w-[600px] h-[600px] rounded-full bg-[#475569] mix-blend-screen"
        />
      </div>
    </div>
  );
}
