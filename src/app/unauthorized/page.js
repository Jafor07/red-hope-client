import Link from "next/link";
import { FiShieldOff } from "react-icons/fi";

export const metadata = {
  title: "Not authorized",
};

export default function UnauthorizedPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <section className="w-full max-w-md rounded-box border border-base-300 bg-base-100 p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
          <FiShieldOff className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-secondary">
          You don&apos;t have access to this page
        </h1>
        <p className="mt-3 text-sm leading-6 text-base-content/65">
          Your account doesn&apos;t have permission to open this page. It may
          be limited to a different role or to active accounts. If you think
          this is a mistake, contact an administrator.
        </p>
        <Link href="/" className="btn btn-primary mt-6">
          Go home
        </Link>
      </section>
    </main>
  );
}
