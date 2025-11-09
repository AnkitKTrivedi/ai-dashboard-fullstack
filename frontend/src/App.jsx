import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Sidebar from "./components/Sidebar";
import TopNav from "./components/TopNav";

function requireAuth() {
  return !!localStorage.getItem("token");
}

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="ml-8 p-2">
        <TopNav />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/chat"
            element={
              requireAuth() ? <Chat /> : <Navigate to="/login" replace />
            }
          />
          <Route
            path="/"
            element={
              requireAuth() ? <Dashboard /> : <Navigate to="/login" replace />
            }
          />
        </Routes>
      </div>
    </div>
  );
}
