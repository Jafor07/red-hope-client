import Footer from "@/components/site/Footer";
import ChatWidget from "@/components/site/ChatWidget";
import Navbar from "@/components/site/Navbar";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Layout for public site pages (/ and the auth pages). Reads the session on
 * the server to decide what the navbar shows; the dashboard lives outside
 * this group and uses its own sidebar layout instead.
 */
export default async function SiteLayout({ children }) {
  const currentUser = await getCurrentUser();

  // Pass only what the navbar needs to the client component.
  const user = currentUser
    ? {
        name: currentUser.name,
        email: currentUser.email,
        image: currentUser.image,
        role: currentUser.role,
      }
    : null;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-field focus:bg-secondary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <Navbar user={user} />
      <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {children}
      </div>
      <Footer />
      <ChatWidget />
    </>
  );
}
