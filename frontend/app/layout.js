import "./globals.css";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { ProgressProvider } from "@/context/ProgressContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "LearnGo",
  description: "Practice. Learn. Grow.",
};

// The root layout wraps EVERY page. The providers make the logged-in user and
// their progress available everywhere (React Context).
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <ProgressProvider>{children}</ProgressProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
