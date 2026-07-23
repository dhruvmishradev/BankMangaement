import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HDFC Bank - Premium Digital Account Portal",
  description: "Secure premium account management portal for HDFC Bank.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
