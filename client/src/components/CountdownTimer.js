/**
 * CountdownTimer.js – Displays a live countdown to a target date.
 *
 * Props:
 *   targetDate  – Date object or ISO string for the unlock time
 *   onComplete  – callback fired when countdown hits zero
 */

import React, { useState, useEffect, useCallback } from "react";

function CountdownTimer({ targetDate, onComplete }) {
  const calcRemaining = useCallback(() => {
    const diff = new Date(targetDate).getTime() - Date.now();
    if (diff <= 0) return null;

    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  }, [targetDate]);

  const [remaining, setRemaining] = useState(calcRemaining);

  useEffect(() => {
    const timer = setInterval(() => {
      const r = calcRemaining();
      if (!r) {
        clearInterval(timer);
        setRemaining(null);
        if (onComplete) onComplete();
        return;
      }
      setRemaining(r);
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, onComplete, calcRemaining]);

  if (!remaining) {
    return <p className="text-center text-muted">⏰ Time's up!</p>;
  }

  return (
    <div className="countdown">
      <div className="unit">
        <div className="num">{remaining.days}</div>
        <div className="label">Days</div>
      </div>
      <div className="unit">
        <div className="num">{remaining.hours}</div>
        <div className="label">Hours</div>
      </div>
      <div className="unit">
        <div className="num">{remaining.minutes}</div>
        <div className="label">Min</div>
      </div>
      <div className="unit">
        <div className="num">{remaining.seconds}</div>
        <div className="label">Sec</div>
      </div>
    </div>
  );
}

export default CountdownTimer;
