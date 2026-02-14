import React from 'react';

export default function OfferTicker() {
  return (
    <div className="bg-teal-600 text-white overflow-hidden">
      <div
        className="flex whitespace-nowrap py-2 font-medium"
        style={{
          animation: "marquee 18s linear infinite",
        }}
      >
        <span className="mx-10">🔥 Flat 20% OFF on Full Body Checkups</span>
        <span className="mx-10">🧪 Free CBC Test on Selected Packages</span>
        <span className="mx-10">🚚 Free Home Sample Collection</span>
        <span className="mx-10">⏱ Reports within 24 Hours</span>
      </div>

      <style>
        {`
          @keyframes marquee {
            0% {
              transform: translateX(100%);
            }
            100% {
              transform: translateX(-100%);
            }
          }
        `}
      </style>
    </div>
  );
}
