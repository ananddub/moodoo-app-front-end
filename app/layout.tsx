import { Manrope } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthProvider } from "@/context/AuthContext";
import { WorkspaceProvider } from "@/context/WorkspaceContext";
import { Metadata } from "next";
import { SplashScreen } from "@/components/SplashScreen";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "moo.doo",
  description: "Track your mood, find your groove.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <meta name="google-adsense-account" content="ca-pub-1892658106690287" />
      </head>
      <body
        className={`${manrope.variable} antialiased min-h-screen flex justify-center bg-gray-100 dark:bg-neutral-900 font-sans`}
      >
        <SplashScreen />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AuthProvider>
            <WorkspaceProvider>
              <div className="w-full max-w-md min-h-screen bg-[var(--background)] text-[var(--foreground)] shadow-2xl overflow-x-hidden relative">
                {/* ThemeToggle removed as we enforcing dark mode per design? Or keep it hidden. */}
                <div className="hidden">
                  <ThemeToggle />
                </div>
                {children}
              </div>
            </WorkspaceProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
