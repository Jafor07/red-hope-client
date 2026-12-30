"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiMenu, FiX } from "react-icons/fi";
import BrandMark from "@/components/BrandMark";
import LogoutButton from "@/components/auth/LogoutButton";
import { ROLE_LABELS } from "@/lib/constants";
import UserAvatar from "./UserAvatar";
import UserMenu from "./UserMenu";
import LanguageButton from "@/components/LanguageButton";

/**
 * Public site navbar.
 * - Guest: logo, Donation Requests, Find Donors, Login.
 * - Logged in: logo, Donation Requests, Find Donors, Funding, avatar menu
 *   (Dashboard, Logout).
 * Below the `lg` breakpoint everything collapses into a menu button so the
 * links never wrap on tablets.
 * The `user` prop comes from the server layout (session checked on the server).
 */
export default function Navbar({ user }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/donation-requests", label: "Donation Requests" },
    { href: "/search", label: "Find Donors" },
  ];
  if (user) {
    links.push({ href: "/funding", label: "Funding" });
  }

  const isActive = (href) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/95 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <BrandMark href="/" />

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-field px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-secondary/80 hover:bg-base-200 hover:text-secondary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <LanguageButton />
          <div className="hidden lg:block">
            {user ? (
              <UserMenu user={user} />
            ) : (
              <Link href="/login" className="btn btn-primary btn-sm px-5">
                Login
              </Link>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="btn btn-ghost btn-square lg:hidden"
        >
          {open ? (
            <FiX className="h-5 w-5" aria-hidden="true" />
          ) : (
            <FiMenu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {open && (
        <div
          id="mobile-menu"
          className="border-t border-base-300 bg-base-100 px-4 pb-5 pt-3 lg:hidden"
        >
          {user && (
            <div className="mb-3 flex items-center gap-3 rounded-box border border-base-300 bg-base-200/60 p-3">
              <UserAvatar
                user={user}
                className="h-10 w-10"
                textClassName="text-sm"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-secondary">
                  {user.name}
                </p>
                <p className="truncate text-xs text-base-content/55">
                  {user.email}
                </p>
              </div>
              <span className="badge badge-secondary badge-sm ml-auto shrink-0">
                {ROLE_LABELS[user.role] || user.role}
              </span>
            </div>
          )}

          <div className="flex flex-col gap-1">
            {links.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-field px-3 py-2.5 text-sm font-semibold ${
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-secondary hover:bg-base-200"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-3 flex flex-col gap-2 border-t border-base-300 pt-3">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="btn btn-primary btn-sm w-full"
                >
                  Dashboard
                </Link>
                <LogoutButton
                  className="btn btn-outline btn-sm w-full gap-2"
                  onSignedOut={() => setOpen(false)}
                />
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="btn btn-primary btn-sm w-full"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="btn btn-outline btn-sm w-full"
                >
                  Join as a donor
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
