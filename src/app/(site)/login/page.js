import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { redirectIfLoggedIn } from "@/lib/session";

export const metadata = {
  title: "Log in",
  description: "Log in to your RoktoSetu account.",
};

function LoginFormFallback() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="h-11 w-full skeleton rounded-field" />
      <div className="h-11 w-full skeleton rounded-field" />
      <div className="h-11 w-full skeleton rounded-field" />
      <div className="mx-auto h-4 w-48 skeleton rounded-field" />
    </div>
  );
}

export default async function LoginPage() {
  await redirectIfLoggedIn();

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to create donation requests, accept requests near you, and manage your donor profile."
      asideTitle="Every drop counts."
      asideText="Sign in to stay connected to donors and people who need blood around you."
      points={[
        "See pending requests and respond quickly",
        "Keep your profile and location up to date",
        "Manage requests from a single dashboard",
      ]}
    >
      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
