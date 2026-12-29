import Image from "next/image";
import Link from "next/link";

import { LogoMark } from "@/components/logo-mark";

export const Logo = ({ href = "/" }: { href?: string }) => (
  <Link href={href} className="flex items-center gap-2.5 font-sora text-xl font-bold">
    <LogoMark className="size-9" />
    <span>
      Prep<span className="text-lilac">AI</span>
    </span>
  </Link>
);

export function Avatar({ user, size = 36 }: { user: User; size?: number }) {
  const box = { width: size, height: size };
  return user.profileImageUrl ? (
    <Image
      src={user.profileImageUrl}
      alt=""
      {...box}
      style={box}
      className="shrink-0 rounded-full object-cover"
    />
  ) : (
    <span
      aria-hidden
      style={{ ...box, fontSize: size * 0.42 }}
      className="grid shrink-0 place-items-center rounded-full bg-brand-deep font-sora font-semibold text-lilac"
    >
      {user.name.charAt(0).toUpperCase()}
    </span>
  );
}

export const FormMessage = ({ state }: { state: FormState }) => (
  <div aria-live="polite">
    {state?.error && (
      <p className="rounded-xl border border-bad/40 bg-bad/10 px-4 py-3 text-bad">{state.error}</p>
    )}
    {state?.message && (
      <p className="rounded-xl border border-good/40 bg-good/10 px-4 py-3 text-good">
        {state.message}
      </p>
    )}
  </div>
);
