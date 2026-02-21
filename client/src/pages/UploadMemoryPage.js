/**
 * UploadMemoryPage.js – AI Memory Vault page.
 *
 * User uploads 1–2 images + 1 audio file (or typed fallback text).
 * Backend uses Whisper + GPT to generate transcript, story, summary, letter.
 * Shows a "Sealing Memory..." loading screen, then a 60-second vault countdown,
 * then reveals the AI-generated content with a fade animation.
 */

import React, { useState } from "react";
import axios from "axios";
import CountdownTimer from "../components/CountdownTimer";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

function UploadMemoryPage() {
  // Form state
  const [images, setImages] = useState([]);
  const [audio, setAudio] = useState(null);
  const [fallbackText, setFallbackText] = useState("");

  // Flow state
  const [loading, setLoading] = useState(false);
  const [vaultLocked, setVaultLocked] = useState(false);
  const [vaultTarget, setVaultTarget] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Video generation state
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState(null);
  const [videoError, setVideoError] = useState("");

  // ---------------------------------------------------------------------------
  // Submit handler – calls POST /generate-memory
  // ---------------------------------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setRevealed(false);
    setVaultLocked(false);
    setVideoUrl(null);
    setVideoError("");

    if (images.length === 0 && !audio && !fallbackText.trim()) {
      setError("Please upload at least one image or audio, or type a fallback message.");
      return;
    }

    const formData = new FormData();
    images.forEach((img) => formData.append("images", img));
    if (audio) formData.append("audio", audio);
    if (fallbackText.trim()) formData.append("fallbackText", fallbackText);

    try {
      setLoading(true);
      const res = await axios.post(`${API}/generate-memory`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data);

      // Start 60-second vault countdown
      setVaultTarget(new Date(Date.now() + 60 * 1000));
      setVaultLocked(true);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Video generation handler – calls POST /generate-video
  // ---------------------------------------------------------------------------
  const handleGenerateVideo = async () => {
    if (!result) return;
    setVideoError("");
    setVideoLoading(true);
    try {
      // Gather the server-side image paths returned by /generate-memory
      const imagePaths = result.images || [];
      if (imagePaths.length === 0) {
        setVideoError("No images available to create a video. Upload images first.");
        setVideoLoading(false);
        return;
      }

      const res = await axios.post(`${API}/generate-video`, {
        imagePaths,
        audioPath: result.audioPath || null,
        storyText: result.story || "",
      });

      setVideoUrl(res.data.videoUrl);
    } catch (err) {
      console.error(err);
      setVideoError(err.response?.data?.error || "Failed to generate video.");
    } finally {
      setVideoLoading(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  // STATE 1 – Loading / sealing
  if (loading) {
    return (
      <div className="card loading-overlay">
        <div className="spinner" />
        <h2>Sealing Memory…</h2>
        <p className="text-muted">Our AI is crafting your story. Hold tight ✨</p>
      </div>
    );
  }

  // STATE 2 – Vault locked countdown
  if (vaultLocked && !revealed) {
    return (
      <div className="card vault-locked">
        <div className="lock-icon">🔒</div>
        <h2>Vault Locked</h2>
        <p className="text-muted">Your memory is sealed. Unlocking in…</p>
        <CountdownTimer
          targetDate={vaultTarget}
          onComplete={() => setRevealed(true)}
        />
      </div>
    );
  }

  // STATE 3 – Revealed content
  if (revealed && result) {
    return (
      <div className="card fade-in">
        <h2>🔓 Memory Unlocked</h2>

        {/* Transcript */}
        <div className="result-section">
          <h3>📝 Transcript</h3>
          <p>{result.transcript}</p>
        </div>

        {/* Story */}
        <div className="result-section">
          <h3>📖 Your Memory Story</h3>
          <p>{result.story}</p>
        </div>

        {/* Summary */}
        <div className="result-section">
          <h3>💫 Emotional Summary</h3>
          <p>{result.summary}</p>
        </div>

        {/* Letter */}
        <div className="result-section">
          <h3>💌 Letter to Future You</h3>
          <p>{result.letter}</p>
        </div>

        {/* Images */}
        {result.images && result.images.length > 0 && (
          <div className="result-section">
            <h3>🖼️ Uploaded Images</h3>
            <div className="image-preview">
              {result.images.map((src, i) => (
                <img key={i} src={`${API}${src}`} alt={`memory-${i}`} />
              ))}
            </div>
          </div>
        )}

        {/* ---- Video Generation ---- */}
        <div className="result-section mt-3">
          {!videoUrl && !videoLoading && (
            <button
              className="btn btn-primary"
              style={{ width: "100%" }}
              onClick={handleGenerateVideo}
              disabled={!result.images || result.images.length === 0}
            >
              🎬 Generate Memory Video
            </button>
          )}

          {videoLoading && (
            <div className="loading-overlay" style={{ padding: "1.5rem" }}>
              <div className="spinner" />
              <p className="text-muted">Creating your memory video… this may take a moment 🎥</p>
            </div>
          )}

          {videoError && <div className="error-msg mt-2">{videoError}</div>}

          {videoUrl && (
            <div className="fade-in mt-2">
              <h3>🎬 Your Memory Video</h3>
              <video
                controls
                src={`${API}${videoUrl}`}
                style={{ width: "100%", borderRadius: "12px", marginTop: "0.5rem" }}
              />
              <div className="text-center mt-2">
                <a
                  href={`${API}${videoUrl}`}
                  download="memory-vault-video.mp4"
                  className="btn btn-secondary"
                >
                  ⬇️ Download Video
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="mt-3 text-center">
          <button
            className="btn btn-secondary"
            onClick={() => {
              setResult(null);
              setRevealed(false);
              setVaultLocked(false);
              setImages([]);
              setAudio(null);
              setFallbackText("");
              setVideoUrl(null);
              setVideoError("");
            }}
          >
            Create Another Memory
          </button>
        </div>
      </div>
    );
  }

  // STATE 0 – Upload form
  return (
    <div className="card">
      <h2>🧠 AI Memory Vault</h2>
      <p className="text-muted mt-1" style={{ marginBottom: "1.25rem" }}>
        Upload images &amp; a voice note. Our AI will craft a nostalgic story just for you.
      </p>

      {error && <div className="error-msg">{error}</div>}

      <form onSubmit={handleSubmit}>
        {/* Images */}
        <label>Images (1–2)</label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setImages(Array.from(e.target.files).slice(0, 2))}
        />

        {/* Audio */}
        <label>Voice Note (audio file)</label>
        <input
          type="file"
          accept="audio/*"
          onChange={(e) => setAudio(e.target.files[0] || null)}
        />

        {/* Fallback text */}
        <label>Or type your memory (fallback if no audio)</label>
        <textarea
          placeholder="Describe your favourite campus memory…"
          value={fallbackText}
          onChange={(e) => setFallbackText(e.target.value)}
        />

        <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
          Seal My Memory 🔐
        </button>
      </form>
    </div>
  );
}

export default UploadMemoryPage;
