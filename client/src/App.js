/**
 * App.js – Root component with React Router navigation.
 */

import React from "react";
import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import UploadMemoryPage from "./pages/UploadMemoryPage";
import CreateCapsulePage from "./pages/CreateCapsulePage";
import ViewCapsulePage from "./pages/ViewCapsulePage";

function App() {
  return (
    <Router>
      <div className="app-container">
        {/* ---------- Header ---------- */}
        <h1>Memory Vault</h1>
        <p className="tagline">Message today. Discover tomorrow.</p>

        {/* ---------- Navigation ---------- */}
        <nav className="nav-bar">
          <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")}>
            🧠 AI Memory
          </NavLink>
          <NavLink to="/create" className={({ isActive }) => (isActive ? "active" : "")}>
            💊 Create Capsule
          </NavLink>
          <NavLink to="/view" className={({ isActive }) => (isActive ? "active" : "")}>
            🔍 View Capsule
          </NavLink>
        </nav>

        {/* ---------- Routes ---------- */}
        <Routes>
          <Route path="/" element={<UploadMemoryPage />} />
          <Route path="/create" element={<CreateCapsulePage />} />
          <Route path="/view" element={<ViewCapsulePage />} />
          <Route path="/view/:id" element={<ViewCapsulePage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
