"use client";

import { Toaster } from "sonner";
import { SessionProvider } from "@/lib/session";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#FFFCF6",
            color: "#1C1A17",
            border: "1px solid rgba(28,26,23,0.12)",
            borderRadius: "14px",
            fontFamily: "var(--font-sans)",
          },
        }}
      />
    </SessionProvider>
  );
}
