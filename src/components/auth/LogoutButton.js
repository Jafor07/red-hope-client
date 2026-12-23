"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FiLogOut } from "react-icons/fi";
import { authClient } from "@/lib/auth-client";

export default function LogoutButton({
  className = "btn btn-outline btn-sm",
  onSignedOut,
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    if (pending) return;
    setPending(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message || "Could not log you out. Please try again.");
        setPending(false);
        return;
      }
      toast.success("Logged out");
      onSignedOut?.();
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not log you out. Please try again.");
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className={`${className} gap-2`}
    >
      {pending ? (
        <span className="loading loading-spinner loading-xs" aria-hidden="true" />
      ) : (
        <FiLogOut aria-hidden="true" />
      )}
      {pending ? "Logging out..." : "Logout"}
    </button>
  );
}
