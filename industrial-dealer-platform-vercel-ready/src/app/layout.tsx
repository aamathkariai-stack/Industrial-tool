import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand.config";
import { WorkspaceProvider } from "@/components/providers/WorkspaceProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: `${BRAND_CONFIG.name} | 3D Industrial Machine & Tooling Platform`,
  description:
    "Authorized multi-brand industrial dealer platform in India featuring interactive 3D machine-to-tool connectivity, technical datasheets, and RFQ workflows.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        <WorkspaceProvider>{children}</WorkspaceProvider>
      </body>
    </html>
  );
}
