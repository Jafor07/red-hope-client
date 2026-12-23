import {
  FiClipboard,
  FiFilePlus,
  FiFileText,
  FiGrid,
  FiUser,
  FiUsers,
} from "react-icons/fi";

/**
 * Navigation for the dashboard sidebar, filtered by role.
 *
 * - Every role: Dashboard, Profile, My Donation Requests, Create Donation Request.
 * - Volunteer and admin: All Donation Requests.
 * - Admin only: All Users.
 *
 * Hiding a link is only for a clean UI. Every dashboard page checks the role
 * again on the server with requireUser({ roles }) and the Express API repeats
 * the check on every request, so typing a URL by hand changes nothing.
 */
export function getDashboardNav(role, status = "active") {
  const isAdmin = role === "admin";
  const isStaff = role === "volunteer" || isAdmin;
  const canCreate = status !== "blocked";

  const requestItems = [
    {
      href: "/dashboard/my-donation-requests",
      label: "My Donation Requests",
      icon: FiFileText,
      // The edit page lives under /dashboard/donation-requests/[id]/edit;
      // keep "My Donation Requests" highlighted there too.
      match: ["/dashboard/donation-requests"],
      description:
        "Every request you have posted, with status filters, edit, delete and view actions.",
    },
  ];

  // Blocked accounts can browse the dashboard but cannot create requests
  // (the create page and the API reject them too).
  if (canCreate) {
    requestItems.push({
      href: "/dashboard/create-donation-request",
      label: "Create Donation Request",
      icon: FiFilePlus,
      description:
        "Ask for blood with recipient, hospital, blood group, date and time details.",
    });
  }

  if (isStaff) {
    requestItems.push({
      href: "/dashboard/all-blood-donation-request",
      label: "All Donation Requests",
      icon: FiClipboard,
      audience: isAdmin ? "Admin" : "Admins & volunteers",
      description: isAdmin
        ? "See every request on RoktoSetu and manage them like their owner."
        : "See every request and move in-progress ones to done or canceled.",
    });
  }

  const groups = [
    {
      label: "Overview",
      items: [
        {
          href: "/dashboard",
          label: "Dashboard",
          icon: FiGrid,
          exact: true,
          description: "Your welcome page and account snapshot.",
        },
        {
          href: "/dashboard/profile",
          label: "Profile",
          icon: FiUser,
          description:
            "View and update your name, photo, blood group and address.",
        },
      ],
    },
    {
      label: "Donation requests",
      items: requestItems,
    },
  ];

  if (isAdmin) {
    groups.push({
      label: "Administration",
      items: [
        {
          href: "/dashboard/all-users",
          label: "All Users",
          icon: FiUsers,
          audience: "Admin",
          description:
            "Block or unblock accounts and promote donors to volunteer or admin.",
        },
      ],
    });
  }

  return groups;
}

/** Flat list of links for the current role (used by the dashboard home). */
export function getDashboardLinks(role, status = "active") {
  return getDashboardNav(role, status).flatMap((group) =>
    group.items.map((item) => ({ ...item, group: group.label })),
  );
}
