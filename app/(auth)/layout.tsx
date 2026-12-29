import { Logo } from "@/components/brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 py-6">
      <header>
        <Logo />
      </header>
      <main className="flex flex-1 flex-col justify-center py-10">{children}</main>
    </div>
  );
}
