import Link from "next/link";
import { useRouter } from "next/router";

export default function Navbar() {
  const { pathname } = useRouter();

  const links = [
    { href: "/", label: "Home" },
    { href: "/posts", label: "Posts" },
    { href: "/login", label: "Login" },
    { href: "/register", label: "Register" },
  ];

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-white border-b border-neutral-200 px-6 py-3 flex items-center gap-6">
      <span className="text-lg font-bold text-neutral-800 mr-auto">My App</span>
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className={`text-sm font-medium transition-colors ${
            pathname === href
              ? "text-neutral-900 underline underline-offset-4"
              : "text-neutral-500 hover:text-neutral-800"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
