"use client";

import { Toaster } from "react-hot-toast";

export default function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 3500,
        style: {
          background: "#14213D",
          color: "#ffffff",
          borderRadius: "0.75rem",
          fontSize: "0.9rem",
        },
        success: {
          iconTheme: { primary: "#0F766E", secondary: "#ffffff" },
        },
        error: {
          iconTheme: { primary: "#B4122F", secondary: "#ffffff" },
        },
      }}
    />
  );
}
