import React, { useEffect, useState } from "react";

export const Meteors = ({ count = 20 }) => {
  const [meteors, setMeteors] = useState([]);

  useEffect(() => {
    // Determine the viewport width for better meteor distribution
    const wWidth = window.innerWidth;
    const newMeteors = new Array(count).fill(true).map(() => ({
      left: Math.floor(Math.random() * wWidth) + "px",
      animationDelay: Math.random() * 5 + 0.2 + "s",
      animationDuration: Math.floor(Math.random() * 8 + 4) + "s",
      height: Math.floor(Math.random() * 150 + 50) + "px",
      opacity: Math.random() * 0.4 + 0.1,
    }));
    setMeteors(newMeteors);
  }, [count]);

  return (
    <>
      <style>{`
        @keyframes fall-down {
          0% {
            transform: translateY(-20vh);
            opacity: 0;
          }
          10% { opacity: var(--meteor-opacity); }
          90% { opacity: var(--meteor-opacity); }
          100% {
            transform: translateY(120vh);
            opacity: 0;
          }
        }
      `}</style>
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden mix-blend-screen">
        {meteors.map((m, idx) => (
          <span
            key={idx}
            className="absolute top-0 rounded-full bg-gradient-to-b from-indigo-400/80 to-transparent w-[1px]"
            style={{
              left: m.left,
              height: m.height,
              animation: `fall-down ${m.animationDuration} linear infinite`,
              animationDelay: m.animationDelay,
              "--meteor-opacity": m.opacity,
            }}
          ></span>
        ))}
      </div>
    </>
  );
};
