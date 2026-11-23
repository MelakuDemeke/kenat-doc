import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import { currentUser } from "@/lib/firebase/session.js";
import { AdminPanel } from "@/components/console/AdminPanel.jsx";
import { UpgradeQueue } from "@/components/console/UpgradeQueue.jsx";
import { PricingEditor } from "@/components/console/PricingEditor.jsx";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await currentUser();

  // notFound() rather than a redirect or an error: a non-admin gets no signal that
  // this route exists at all. The API routes enforce this again server-side, so
  // hiding the page is defence in depth, not the only check.
  if (!user?.isAdmin) notFound();

  return (
    <div className="k-page min-h-screen">
      <div className="mx-auto w-full max-w-[88rem] px-5 sm:px-8 lg:px-12 pt-12 pb-20 lg:pt-16 lg:pb-28">
        <Link href="/console" className="k-link inline-flex items-center gap-1.5 text-sm font-medium">
          <FiArrowLeft aria-hidden="true" /> Back to console
        </Link>

        <header className="mt-6 border-b k-border pb-8 mb-10">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.045em] leading-[1.05]">Admin</h1>
          <p className="mt-3 text-lg k-muted leading-relaxed">
            Users, usage and manual billing. Signed in as <span className="text-[var(--fg)]">{user.email}</span>.
          </p>
        </header>

        {/* Payments first: it is the only part of this page with work waiting on it. */}
        <div className="space-y-14">
          <UpgradeQueue />
          <PricingEditor />
          <section>
            <h2 className="text-xl font-semibold tracking-[-0.02em] mb-4">Accounts</h2>
            <AdminPanel />
          </section>
        </div>
      </div>
    </div>
  );
}
