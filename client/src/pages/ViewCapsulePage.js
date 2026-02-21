/**
 * ViewCapsulePage.js – View / unlock a time capsule.
 *
 * If the capsule's unlockDate has passed  → show full content with fade-in.
 * If still locked → show locked UI with live countdown timer.
 * User can enter a capsule ID or get one from the URL param.
 */

import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import CountdownTimer from "../components/CountdownTimer";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

function ViewCapsulePage() {
  const { id: paramId } = useParams();
  const [capsuleId, setCapsuleId] = useState(paramId || "");
  const [capsule, setCapsule] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ---------------------------------------------------------------------------
  // Fetch capsule
  // ---------------------------------------------------------------------------
  const fetchCapsule = useCallback(async (id) => {
    if (!id) return;
    setError("");
    setCapsule(null);
    setLoading(true);
    try {
      const res = await axios.get(`${API}/capsule/${id}`);
      setCapsule(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Could not find that capsule.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-fetch when URL param present
  useEffect(() => {
    if (paramId) {
      setCapsuleId(paramId);
      fetchCapsule(paramId);
    }
  }, [paramId, fetchCapsule]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCapsule(capsuleId.trim());
  };

  // ---------------------------------------------------------------------------
  // Helpers to detect media type from URL
  // ---------------------------------------------------------------------------
  const isImage = (url) => /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
  const isVideo = (url) => /\.(mp4|webm|ogg|mov)$/i.test(url);
  const isAudio = (url) => /\.(mp3|wav|ogg|m4a|webm)$/i.test(url);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="card">
      <h2>🔍 View a Time Capsule</h2>

      {/* Search bar */}
      <form onSubmit={handleSearch} style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem" }}>
        <input
          type="text"
          placeholder="Enter Capsule ID…"
          value={capsuleId}
          onChange={(e) => setCapsuleId(e.target.value)}
          style={{ flex: 1, marginBottom: 0 }}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "…" : "Open"}
        </button>
      </form>

      {error && <div className="error-msg">{error}</div>}

      {/* Loading */}
      {loading && (
        <div className="loading-overlay">
          <div className="spinner" />
          <p className="text-muted">Fetching capsule…</p>
        </div>
      )}

      {/* ------ LOCKED ------ */}
      {capsule && capsule.status === "locked" && (
        <div className="vault-locked fade-in">
          <div className="lock-icon">🔒</div>
          <h2>Vault Locked</h2>
          <p className="text-muted">{capsule.message}</p>
          <CountdownTimer
            targetDate={capsule.unlockDate}
            onComplete={() => fetchCapsule(capsuleId)}
          />
        </div>
      )}

      {/* ------ UNLOCKED ------ */}
      {capsule && capsule.status === "unlocked" && (
        <div className="fade-in">
          <h2 style={{ color: "#86efac" }}>🔓 Capsule Unlocked!</h2>
          <p className="text-muted" style={{ marginBottom: "0.5rem" }}>
            Created: {new Date(capsule.createdAt).toLocaleString()} &nbsp;|&nbsp;
            Unlocked: {new Date(capsule.unlockDate).toLocaleString()}
          </p>

          {/* Message */}
          <div className="result-section">
            <h3>💬 Your Message</h3>
            <p>{capsule.messageText}</p>
          </div>

          {/* AI Story */}
          {capsule.aiStory && (
            <div className="result-section">
              <h3>✨ AI-Generated Story</h3>
              <p>{capsule.aiStory}</p>
            </div>
          )}

          {/* AI Video */}
          {capsule.aiVideoUrl && (
            <div className="result-section">
              <h3>🎬 AI Memory Video</h3>
              <video
                controls
                src={`${API}${capsule.aiVideoUrl}`}
                style={{ width: "100%", borderRadius: "12px", marginTop: "0.5rem" }}
              />
              <a
                href={`${API}${capsule.aiVideoUrl}`}
                download
                className="btn btn-secondary"
                style={{ display: "inline-block", marginTop: "0.5rem" }}
              >
                ⬇️ Download Video
              </a>
            </div>
          )}

          {/* Reminders */}
          {capsule.reminders && capsule.reminders.length > 0 && (
            <div className="result-section">
              <h3>⏰ Reminders</h3>
              <div className="reminder-list view-reminder-list">
                {capsule.reminders.map((r) => (
                  <div key={r._id} className="reminder-item">
                    <div className="reminder-item-left">
                      <span className="reminder-date-badge">
                        🗓️ {new Date(r.reminderDate).toLocaleString()}
                      </span>
                      <span className="reminder-msg-text">{r.reminderMsg}</span>
                    </div>
                    {r.sent && <span className="reminder-sent-badge">✅ Sent</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Media */}
          {capsule.mediaUrl && (
            <div className="result-section capsule-media">
              <h3>📎 Attached Media</h3>
              {isImage(capsule.mediaUrl) && (
                <img src={`${API}${capsule.mediaUrl}`} alt="capsule media" />
              )}
              {isVideo(capsule.mediaUrl) && (
                <video controls src={`${API}${capsule.mediaUrl}`} />
              )}
              {isAudio(capsule.mediaUrl) && (
                <audio controls src={`${API}${capsule.mediaUrl}`} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ViewCapsulePage;
