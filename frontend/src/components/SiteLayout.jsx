import React from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export const SiteLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-brand-bg text-brand-ink">
    <Navbar />
    <main className="flex-1 pt-20">{children}</main>
    <Footer />
  </div>
);
