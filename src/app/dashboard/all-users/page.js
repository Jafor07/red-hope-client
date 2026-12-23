import AllUsersView from "@/components/dashboard/AllUsersView";
import PageHeader from "@/components/dashboard/PageHeader";
import { requireUser } from "@/lib/session";

export const metadata = { title: "All Users" };

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AllUsersPage() {
  const user = await requireUser({ roles: ["admin"], next: "/dashboard/all-users" });

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="All users"
        description="Manage account status and roles. Administrators cannot block themselves or change their own role."
      />
      <AllUsersView currentUserId={user.id} />
    </>
  );
}
