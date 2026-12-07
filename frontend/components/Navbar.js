"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useProgress } from "@/context/ProgressContext";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", match: ["/dashboard"] },
  { href: "/catalog", label: "Catalog", match: ["/catalog", "/courses", "/lessons", "/quizzes"] },
  { href: "/search", label: "Search", match: ["/search"] },
  { href: "/attempts", label: "Attempts", match: ["/attempts"] },
  { href: "/reminders", label: "Reminders", match: ["/reminders"] },
  { href: "/profile", label: "Profile", match: ["/profile"] },
];

export default function Navbar() {
  const { logout } = useAuth();
  const { notifications } = useProgress();
  const pathname = usePathname();
  const router = useRouter();

  const unreadCount = (notifications || []).filter((n) => !n.isRead).length;

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/dashboard" className="nav-logo">
          <Image src="/logo.png" alt="LearnGo" width={133} height={34} priority />
        </Link>

        <nav className="nav-links">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href}
              className={link.match.some((m) => pathname.startsWith(m)) ? "active" : ""}>
              {link.label}
              {link.href === "/reminders" && unreadCount > 0 ? ` (${unreadCount})` : ""}
            </Link>
          ))}
        </nav>

        <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Log out</button>
      </div>
    </header>
  );
}
