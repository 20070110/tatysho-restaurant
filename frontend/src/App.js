import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import Home from "@/pages/Home";
import Menu from "@/pages/Menu";
import Banquets from "@/pages/Banquets";
import Reviews from "@/pages/Reviews";
import Contacts from "@/pages/Contacts";
import Booking from "@/pages/Booking";
import Login from "@/pages/Login";
import AuthCallback from "@/pages/AuthCallback";
import Admin from "@/pages/Admin";

function AppRouter() {
  const location = useLocation();
  // Synchronous session_id detection prevents race conditions
  if (location.hash?.includes("session_id=")) {
    return <AuthCallback />;
  }
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/banquets" element={<Banquets />} />
      <Route path="/reviews" element={<Reviews />} />
      <Route path="/contacts" element={<Contacts />} />
      <Route path="/booking" element={<Booking />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" theme="dark" toastOptions={{ style: { background: "#1A1210", border: "1px solid rgba(212,175,55,0.3)", color: "#FDFBF7" } }} />
        <AppRouter />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
