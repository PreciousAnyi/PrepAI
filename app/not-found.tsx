import Link from "next/link";

import { buttonClass } from "@/lib/styles";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-start justify-center px-5">
      <h1 className="text-3xl">We couldn&apos;t find that</h1>
      <p className="mt-3 mb-6 text-soft">
        It may have been deleted, or it belongs to a different account.
      </p>
      <Link href="/" className={buttonClass()}>
        Go home
      </Link>
    </div>
  );
}
