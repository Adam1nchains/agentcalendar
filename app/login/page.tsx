import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

type LoginPageProps = {
  searchParams?: Promise<{
    registered?: string;
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">Human access</p>
        <h1>Sign in</h1>
        <LoginForm
          error={params?.error}
          registered={params?.registered === "1"}
        />
        <Link href="/" className="text-link">
          Back to home
        </Link>
      </section>
    </main>
  );
}
