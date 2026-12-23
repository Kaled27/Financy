import { Link, NavLink, Outlet } from "react-router-dom";
import { useMe } from "@/lib/auth";
import { cn, initials } from "@/lib/utils";
import { Logo } from "./logo";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/transacoes", label: "Transações" },
  { to: "/categorias", label: "Categorias" },
];

export function AppLayout() {
  const { data: user } = useMe();

  return (
    <>
      <header className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-gray-200 bg-white px-12 py-4">
        <Logo className="h-6" />
        <nav className="flex gap-5">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn("text-sm/5", isActive ? "font-semibold text-brand-base" : "text-gray-600 hover:text-brand-base")
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <Link
          to="/perfil"
          aria-label="Perfil"
          className="flex size-9 justify-self-end items-center justify-center rounded-full bg-gray-300 text-sm/5 font-medium"
        >
          {user && initials(user.name)}
        </Link>
      </header>
      <main className="mx-auto max-w-[1280px] p-12">
        <Outlet />
      </main>
    </>
  );
}
