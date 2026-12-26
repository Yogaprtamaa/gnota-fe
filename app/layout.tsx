import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Sans } from "next/font/google";
import { AuthProvider } from "@/components/layout/auth-context";
import { OrgProvider } from "@/components/layout/org-context";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: "variable",
  style: ["normal"],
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
    <html
      lang="id"
      className={`${fraunces.variable} ${ibmPlexSans.variable} h-full antialiased`}
    >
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
