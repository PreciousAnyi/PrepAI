import Link from "next/link";
import { Suspense } from "react";

import { Avatar, Logo } from "@/components/brand";
import { signOut } from "@/lib/actions/auth.action";
import { getCurrentUser } from "@/lib/session";

async function Account() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <div className="flex items-center gap-3">
      {user.isGuest ? (
        <Link href="/sign-up" className="rounded-lg px-2 py-2 font-semibold text-lilac hover:underline">
          Create account
        </Link>
      ) : (
        <>
          <span className="hidden max-w-40 truncate text-soft sm:block">{user.name}</span>
          <Avatar user={user} />
        </>
      )}
      <form action={signOut}>
        <button className="rounded-lg px-2 py-2 text-soft hover:text-ink">
          {user.isGuest ? "Leave demo" : "Log out"}
        </button>
      </form>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5">
          <Logo href="/dashboard" />
          {/* The page doesn't have to wait for this. */}
          <Suspense fallback={<div className="size-9 rounded-full bg-raised" />}>
            <Account />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:py-12">{children}</main>
    </>
  );
}
