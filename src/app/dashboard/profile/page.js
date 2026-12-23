import PageHeader from "@/components/dashboard/PageHeader";
import ProfileForm from "@/components/dashboard/ProfileForm";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "Profile",
};

/**
 * Profile page for every role (donor, volunteer, admin).
 * The form is view-only until "Edit profile" is clicked; email, role and
 * status are never editable. The server reads the user fresh on every request.
 */
export default async function ProfilePage() {
  const user = await requireUser({ next: "/dashboard/profile" });

  const profileUser = {
    name: user.name || "",
    email: user.email || "",
    image: user.image || "",
    bloodGroup: user.bloodGroup || "",
    district: user.district || "",
    upazila: user.upazila || "",
    role: user.role,
    status: user.status,
  };

  // After a successful save router.refresh() sends fresh props; the changing
  // key remounts the form in view mode with the saved values.
  const formKey = [
    profileUser.name,
    profileUser.image,
    profileUser.bloodGroup,
    profileUser.district,
    profileUser.upazila,
    profileUser.role,
    profileUser.status,
  ].join("|");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="My profile"
        description="Your photo, blood group and address help us match you with the right requests. Keep them up to date."
      />
      <ProfileForm
        key={formKey}
        user={profileUser}
        joinedLabel={formatDate(user.createdAt)}
      />
    </div>
  );
}
