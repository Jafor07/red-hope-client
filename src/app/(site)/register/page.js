import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";
import { redirectIfLoggedIn } from "@/lib/session";

export const metadata = {
  title: "Create a donor account",
  description:
    "Register as a blood donor on RoktoSetu with your blood group, district and upazila.",
};

function RegisterFormFallback() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="h-16 w-full skeleton rounded-field" />
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="h-11 skeleton rounded-field" />
        <div className="h-11 skeleton rounded-field" />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="h-11 skeleton rounded-field" />
        <div className="h-11 skeleton rounded-field" />
        <div className="h-11 skeleton rounded-field" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="h-11 skeleton rounded-field" />
        <div className="h-11 skeleton rounded-field" />
      </div>
      <div className="h-11 w-full skeleton rounded-field" />
    </div>
  );
}

export default async function RegisterPage() {
  await redirectIfLoggedIn();

  return (
    <AuthShell
      title="Create your donor account"
      subtitle="Tell us your blood group and where you live so we can match you with nearby donation requests. New accounts start as active donors."
      asideTitle="Become the reason someone gets a second chance."
      asideText="Register once, then respond whenever a request matches your blood group and area."
      points={[
        "Free donor account, active right away",
        "Matched with requests in your district and upazila",
        "Track every request from pending to done",
      ]}
    >
      <Suspense fallback={<RegisterFormFallback />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
