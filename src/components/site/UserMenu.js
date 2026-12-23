"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiChevronDown, FiGrid } from "react-icons/fi";
import LogoutButton from "@/components/auth/LogoutButton";
import { ROLE_LABELS } from "@/lib/constants";
import UserAvatar from "./UserAvatar";

/**
 * Avatar dropdown shown in the navbar for logged-in users:
 * name + email + role, Dashboard link and Logout.
 */
export default function UserMenu({ user }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-base-300 bg-base-100 py-1 pl-1 pr-2.5 text-left transition hover:border-primary/40 hover:bg-base-200/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <UserAvatar user={user} className="h-8 w-8" />
        <span className="hidden max-w-28 truncate text-sm font-semibold text-secondary sm:block">
          {user.name}
        </span>
        <FiChevronDown
          className={`h-4 w-4 text-base-content/50 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-lg"
        >
          <div className="flex items-center gap-3 border-b border-base-300 bg-base-200/60 px-4 py-3">
            <UserAvatar user={user} className="h-10 w-10" textClassName="text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-secondary">
                {user.name}
              </p>
              <p className="truncate text-xs text-base-content/55">
                {user.email}
              </p>
              <span className="badge badge-secondary badge-sm mt-1">
                {ROLE_LABELS[user.role] || user.role}
              </span>
            </div>
          </div>

          <div className="p-1.5">
            <Link
              href="/dashboard"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-field px-3 py-2 text-sm font-medium text-secondary transition hover:bg-base-200"
            >
              <FiGrid className="h-4 w-4 text-accent" aria-hidden="true" />
              Dashboard
            </Link>
            <LogoutButton
              className="btn btn-ghost btn-sm mt-0.5 w-full justify-start gap-2.5 px-3 font-medium text-error hover:bg-error/10"
              onSignedOut={() => setOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
