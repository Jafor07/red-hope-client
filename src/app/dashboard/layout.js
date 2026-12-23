import { headers } from "next/headers";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "Dashboard",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Private dashboard layout (no public navbar or footer).
 *
 * `src/proxy.js` forwards the requested pathname as `x-pathname`, so a
 * logged-out visitor to /dashboard/profile is sent to
 * /login?next=%2Fdashboard%2Fprofile and lands back on that page after login.
 * The role checks live at the top of every dashboard page.
 */
export default async function DashboardLayout({ children }) {
  const requestHeaders = await headers();
  const requestedPath = requestHeaders.get("x-pathname") || "/dashboard";
  const user = await requireUser({ next: requestedPath });

  // Pass only what the sidebar and top bar need to the client component.
  const shellUser = {
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    status: user.status,
    bloodGroup: user.bloodGroup,
  };

  return <DashboardShell user={shellUser}>{children}</DashboardShell>;
}
