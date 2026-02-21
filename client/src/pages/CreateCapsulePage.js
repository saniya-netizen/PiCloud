/**
 * CreateCapsulePage.js – Future Me Campus Time Capsule creation.
 *
 * Three-tab interface:
 *  1) ✏️ Create Capsule – Write message, upload media, pick unlock date, optional AI story
 *  2) ⏰ Reminders – Add / manage reminders for an existing capsule
 *  3) 🎬 AI Video – Generate an AI memory video for a capsule
 */

import React, { useState } from "react";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const TABS = [
  { key: "create", icon: "✏️", label: "Create Capsule" },
  { key: "reminders", icon: "⏰", label: "Reminders" },
  { key: "aivideo", icon: "🎬", label: "AI Video" },
];

function CreateCapsulePage() {
  // Shared helpers
  const toLocalDatetime = (date) => {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
      date.getDate()
    )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };
  const nowStr = toLocalDatetime(new Date());

  // ---------- active tab ----------
  const [activeTab, setActiveTab] = useState("create");

  // =================================================================
  // TAB 1: Create Capsule state
  // =================================================================
  const [messageText, setMessageText] = useState("");
  const [media, setMedia] = useState(null);
  const [unlockDate, setUnlockDate] = useState("");
  const [generateAI, setGenerateAI] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState("");

  // =================================================================
  // TAB 2: Reminders state
  // =================================================================
  const [remCapsuleId, setRemCapsuleId] = useState("");
  const [reminders, setReminders] = useState([]);
  const [remDate, setRemDate] = useState("");
  const [remMsg, setRemMsg] = useState("");
  const [remLoading, setRemLoading] = useState(false);
  const [remError, setRemError] = useState("");
  const [remSuccess, setRemSuccess] = useState("");
  const [remFetched, setRemFetched] = useState(false);

  // =================================================================
  // TAB 3: AI Video state
  // =================================================================
  const [vidCapsuleId, setVidCapsuleId] = useState("");
  const [vidLoading, setVidLoading] = useState(false);
  const [vidUrl, setVidUrl] = useState("");
  const [vidError, setVidError] = useState("");

  // =================================================================
  // Handlers – Create Capsule
  // =================================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(null);
    if (!messageText.trim()) return setError("Please write a message for your future self.");
    if (!unlockDate) return setError("Please pick an unlock date.");

    const formData = new FormData();
    formData.append("messageText", messageText);
    formData.append("unlockDate", unlockDate);
    formData.append("generateAI", generateAI);
    if (media) formData.append("media", media);

    try {
      setLoading(true);
      const res = await axios.post(`${API}/create-capsule`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccess(res.data.capsuleId);
      setMessageText("");
      setMedia(null);
      setUnlockDate("");
      setGenerateAI(false);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create capsule.");
    } finally {
      setLoading(false);
    }
  };

  // =================================================================
  // Handlers – Reminders
  // =================================================================
  const fetchReminders = async () => {
    if (!remCapsuleId.trim()) return setRemError("Enter a Capsule ID first.");
    setRemError("");
    setRemSuccess("");
    setRemFetched(false);
    try {
      setRemLoading(true);
      const res = await axios.get(`${API}/capsule/${remCapsuleId.trim()}`);
      setReminders(res.data.reminders || []);
      setRemFetched(true);
    } catch (err) {
      setRemError(err.response?.data?.error || "Could not find capsule.");
    } finally {
      setRemLoading(false);
    }
  };

  const addReminder = async () => {
    if (!remDate) return setRemError("Pick a reminder date.");
    setRemError("");
    setRemSuccess("");
    try {
      setRemLoading(true);
      const res = await axios.post(`${API}/capsule/${remCapsuleId.trim()}/reminder`, {
        reminderDate: remDate,
        reminderMsg: remMsg || undefined,
      });
      setReminders(res.data.reminders);
      setRemDate("");
      setRemMsg("");
      setRemSuccess("Reminder added! ✨");
    } catch (err) {
      setRemError(err.response?.data?.error || "Failed to add reminder.");
    } finally {
      setRemLoading(false);
    }
  };

  const deleteReminder = async (reminderId) => {
    setRemError("");
    setRemSuccess("");
    try {
      setRemLoading(true);
      const res = await axios.delete(
        `${API}/capsule/${remCapsuleId.trim()}/reminder/${reminderId}`
      );
      setReminders(res.data.reminders);
      setRemSuccess("Reminder removed.");
    } catch (err) {
      setRemError(err.response?.data?.error || "Failed to delete reminder.");
    } finally {
      setRemLoading(false);
    }
  };

  // =================================================================
  // Handlers – AI Video
  // =================================================================
  const handleGenAiVideo = async () => {
    if (!vidCapsuleId.trim()) return setVidError("Enter a Capsule ID first.");
    setVidError("");
    setVidUrl("");
    try {
      setVidLoading(true);
      const res = await axios.post(`${API}/capsule/${vidCapsuleId.trim()}/ai-video`);
      setVidUrl(res.data.videoUrl);
    } catch (err) {
      setVidError(err.response?.data?.error || "Failed to generate AI video.");
    } finally {
      setVidLoading(false);
    }
  };

  // =================================================================
  // Render
  // =================================================================
  return (
    <div>
      {/* ---- Tab bar ---- */}
      <div className="tab-bar">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`tab-btn ${activeTab === t.key ? "tab-active" : ""}`}
            onClick={() => setActiveTab(t.key)}
          >
            <span className="tab-icon">{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* ===========  TAB 1 – Create Capsule  =========== */}
      {activeTab === "create" && (
        <div className="card fade-in">
          <h2>💊 Create a Time Capsule</h2>
          <p className="text-muted mt-1" style={{ marginBottom: "1.25rem" }}>
            Write a message to your future self. Choose when it unlocks.
          </p>

          {error && <div className="error-msg">{error}</div>}

          {success && (
            <div className="success-msg">
              ✅ Capsule created!&nbsp;
              <a href={`/view/${success}`}>View it here →</a>
              <br />
              <span className="text-muted" style={{ fontSize: "0.85rem" }}>
                ID: {success}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label>Your Message</label>
            <textarea
              placeholder="Dear future me…"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              rows={5}
            />

            <label>Attach Media (image, audio, or video — optional)</label>
            <input
              type="file"
              accept="image/*,audio/*,video/*"
              onChange={(e) => setMedia(e.target.files[0] || null)}
            />

            <label>Unlock Date &amp; Time</label>
            <input
              type="datetime-local"
              value={unlockDate}
              min={nowStr}
              onChange={(e) => setUnlockDate(e.target.value)}
            />

            <div className="checkbox-row">
              <input
                type="checkbox"
                id="aiToggle"
                checked={generateAI}
                onChange={(e) => setGenerateAI(e.target.checked)}
              />
              <label htmlFor="aiToggle" style={{ marginBottom: 0, cursor: "pointer" }}>
                ✨ Generate AI Story from my message
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%" }}
              disabled={loading}
            >
              {loading ? "Creating…" : "Seal Capsule 🕰️"}
            </button>
          </form>
        </div>
      )}

      {/* ===========  TAB 2 – Reminders  =========== */}
      {activeTab === "reminders" && (
        <div className="card reminder-card fade-in">
          <h2>⏰ Capsule Reminders</h2>
          <p className="text-muted mt-1" style={{ marginBottom: "1.25rem" }}>
            Get gentle nudges before your capsule unlocks. Add multiple reminders with custom messages.
          </p>

          {remError && <div className="error-msg">{remError}</div>}
          {remSuccess && <div className="success-msg">{remSuccess}</div>}

          {/* Capsule ID lookup */}
          <div className="reminder-lookup">
            <label>Capsule ID</label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input
                type="text"
                placeholder="Paste your Capsule ID…"
                value={remCapsuleId}
                onChange={(e) => setRemCapsuleId(e.target.value)}
                style={{ flex: 1, marginBottom: 0 }}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={fetchReminders}
                disabled={remLoading}
              >
                {remLoading ? "…" : "Load"}
              </button>
            </div>
          </div>

          {/* Show after fetch */}
          {remFetched && (
            <div className="reminder-body fade-in">
              {/* Existing reminders */}
              <div className="reminder-list">
                <h3>📋 Scheduled Reminders ({reminders.length})</h3>
                {reminders.length === 0 && (
                  <p className="text-muted" style={{ fontStyle: "italic" }}>
                    No reminders yet. Add one below!
                  </p>
                )}
                {reminders.map((r) => (
                  <div key={r._id} className="reminder-item">
                    <div className="reminder-item-left">
                      <span className="reminder-date-badge">
                        🗓️ {new Date(r.reminderDate).toLocaleString()}
                      </span>
                      <span className="reminder-msg-text">
                        {r.reminderMsg}
                      </span>
                    </div>
                    <button
                      className="btn-remove"
                      title="Remove reminder"
                      onClick={() => deleteReminder(r._id)}
                      disabled={remLoading}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {/* Add new reminder */}
              <div className="add-reminder-form">
                <h3>➕ Add a Reminder</h3>
                <label>Reminder Date &amp; Time</label>
                <input
                  type="datetime-local"
                  value={remDate}
                  min={nowStr}
                  onChange={(e) => setRemDate(e.target.value)}
                />
                <label>Custom Message (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Only 7 days left! 🎉"
                  value={remMsg}
                  onChange={(e) => setRemMsg(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  onClick={addReminder}
                  disabled={remLoading}
                >
                  {remLoading ? "Adding…" : "Add Reminder 🔔"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===========  TAB 3 – AI Video  =========== */}
      {activeTab === "aivideo" && (
        <div className="card ai-video-card fade-in">
          <h2>🎬 AI-Generated Memory Video</h2>
          <p className="text-muted mt-1" style={{ marginBottom: "1.25rem" }}>
            Turn your capsule message into a cinematic memory video with AI-generated poetic text,
            smooth transitions, and your uploaded media.
          </p>

          {vidError && <div className="error-msg">{vidError}</div>}

          <label>Capsule ID</label>
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
            <input
              type="text"
              placeholder="Paste your Capsule ID…"
              value={vidCapsuleId}
              onChange={(e) => setVidCapsuleId(e.target.value)}
              style={{ flex: 1, marginBottom: 0 }}
            />
          </div>

          <button
            type="button"
            className="btn btn-primary ai-video-btn"
            style={{ width: "100%" }}
            onClick={handleGenAiVideo}
            disabled={vidLoading}
          >
            {vidLoading ? (
              <>
                <span className="spinner-inline" /> Generating Video…
              </>
            ) : (
              "🎬 Generate AI Memory Video"
            )}
          </button>

          {vidLoading && (
            <div className="ai-video-progress">
              <div className="progress-bar">
                <div className="progress-fill" />
              </div>
              <p className="text-muted" style={{ marginTop: "0.5rem", fontSize: "0.85rem" }}>
                AI is crafting your memory video… This may take a moment.
              </p>
            </div>
          )}

          {vidUrl && (
            <div className="ai-video-result fade-in">
              <h3>🎥 Your AI Memory Video</h3>
              <video controls src={`${API}${vidUrl}`} style={{ width: "100%", borderRadius: "12px", marginTop: "0.75rem" }} />
              <a
                href={`${API}${vidUrl}`}
                download
                className="btn btn-secondary"
                style={{ display: "block", textAlign: "center", marginTop: "0.75rem" }}
              >
                ⬇️ Download Video
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CreateCapsulePage;
