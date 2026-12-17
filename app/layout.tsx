import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import { AuthProvider } from "@/components/layout/auth-context";
import { OrgProvider } from "@/components/layout/org-context";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sistem Manajemen Donasi & Program Yayasan",
    template: "%s · Sistem Donasi Yayasan",
  },
  description:
    "Platform internal fleksibel untuk pengelolaan donasi, program sosial, dan pertanggungjawaban dana yayasan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${instrumentSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <OrgProvider>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </OrgProvider>
      </body>
    </html>
  );
}
