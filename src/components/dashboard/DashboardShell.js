"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiAlertTriangle, FiArrowLeft, FiMenu, FiX } from "react-icons/fi";
import BrandMark from "@/components/BrandMark";
import LogoutButton from "@/components/auth/LogoutButton";
import BloodBadge from "@/components/site/BloodBadge";
import UserAvatar from "@/components/site/UserAvatar";
import LanguageButton from "@/components/LanguageButton";
import { ROLE_LABELS } from "@/lib/constants";
import { getDashboardNav } from "@/lib/dashboardNav";

/**
 * Dashboard frame: full-width layout with a navy sidebar and no top navbar.
 *
 * - From `lg` (1024px) up the sidebar is always visible on the left.
 * - Below `lg` it becomes an off-canvas drawer opened from the menu button in
 *   the compact top bar. Escape, the overlay, the close button and any link
 *   close it again.
 *
 * `user` is the trimmed object built by the server layout (session checked on
 * the server). The links are filtered by role here, and every page checks the
 * role again on the server.
 */
export default function DashboardShell({ user, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const navGroups = getDashboardNav(user.role, user.status);
  const roleLabel = ROLE_LABELS[user.role] || user.role;
  const isBlocked = user.status === "blocked";

  function closeDrawer() {
    setOpen(false);
    menuButtonRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return undefined;

    // Stop the page behind the drawer from scrolling while it is open.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    // Close the drawer if the window grows to the desktop layout.
    const desktop = window.matchMedia("(min-width: 1024px)");
    function handleBreakpoint(event) {
      if (event.matches) setOpen(false);
    }
    desktop.addEventListener("change", handleBreakpoint);
    document.addEventListener("keydown", handleKeyDown);

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 60);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      desktop.removeEventListener("change", handleBreakpoint);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  function isActive(item) {
    if (item.exact) return pathname === item.href;
    // `match` holds extra prefixes that should highlight this link too
    // (for example the request edit page highlights "My Donation Requests").
    const prefixes = [item.href, ...(item.match ?? [])];
    return prefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
  }

  return (
    <div className="min-h-screen w-full bg-base-200 lg:flex">
      <a
        href="#dashboard-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-field focus:bg-secondary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to dashboard content
      </a>

      {/* Mobile overlay */}
      {open && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={closeDrawer}
          className="fixed inset-0 z-40 cursor-default bg-secondary/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        id="dashboard-sidebar"
        aria-label="Dashboard sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-secondary text-white shadow-2xl transition-[transform,visibility] duration-200 ease-out lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:max-w-none lg:translate-x-0 lg:visible lg:shadow-none ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-5 pb-1 pt-5">
          {/* Compact brand: the tagline does not fit next to the close button. */}
          <BrandMark href="/" tone="light" taglineClassName="hidden" />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Close dashboard menu"
            className="btn btn-ghost btn-sm btn-square text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <FiX className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Signed-in user */}
        <div className="px-4 pt-4">
          <div className="flex items-center gap-3 rounded-box border border-white/10 bg-white/[0.06] p-3">
            <UserAvatar
              user={user}
              className="h-11 w-11"
              textClassName="text-sm"
              fallbackClassName="bg-white/15 text-white"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {user.name}
              </p>
              <p className="truncate text-xs text-white/55">{user.email}</p>
              <span className="mt-1.5 inline-flex items-center rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                {roleLabel}
              </span>
            </div>
            {user.bloodGroup ? (
              <BloodBadge group={user.bloodGroup} size="sm" tone="light" />
            ) : null}
          </div>
        </div>

        <nav
          aria-label="Dashboard"
          className="mt-1 flex-1 overflow-y-auto px-3 pb-4"
        >
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-1.5 pt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
                {group.label}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeDrawer}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-field px-3 py-2.5 text-sm font-medium transition ${
                          active
                            ? "bg-primary text-white shadow-sm"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon
                          className="h-[18px] w-[18px] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link
            href="/"
            onClick={closeDrawer}
            className="flex items-center gap-3 rounded-field px-3 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <FiArrowLeft className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            Back to website
          </Link>
          <LogoutButton className="btn btn-ghost btn-sm h-auto min-h-0 w-full justify-start gap-3 rounded-field px-3 py-2.5 text-sm font-medium normal-case text-white/70 hover:bg-white/10 hover:text-white" />
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-base-300 bg-base-100/95 px-4 backdrop-blur sm:px-6 lg:hidden">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open dashboard menu"
            aria-expanded={open}
            aria-controls="dashboard-sidebar"
            className="btn btn-ghost btn-square -ml-2"
          >
            <FiMenu className="h-5 w-5" aria-hidden="true" />
          </button>
          <BrandMark href="/" taglineClassName="hidden sm:block" />
          <LanguageButton className="ml-auto" />
          <Link
            href="/dashboard/profile"
            aria-label="Open my profile"
            className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <UserAvatar user={user} className="h-9 w-9" />
          </Link>
        </header>

        <div className="hidden justify-end px-8 pt-4 lg:flex">
          <LanguageButton />
        </div>

        {isBlocked && (
          <div className="border-b border-warning/30 bg-warning/10 px-4 py-3 sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-6xl items-start gap-2.5 text-sm leading-6 text-secondary">
              <FiAlertTriangle
                className="mt-1 h-4 w-4 shrink-0 text-warning"
                aria-hidden="true"
              />
              <p>
                <span className="font-semibold">Your account is blocked.</span>{" "}
                You can browse the dashboard, but creating donation requests and
                donating are disabled until an admin unblocks you.
              </p>
            </div>
          </div>
        )}

        <main id="dashboard-content" tabIndex={-1} className="flex-1 outline-none">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
