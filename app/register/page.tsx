import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">Human onboarding</p>
        <h1>Create your workspace</h1>
        <RegisterForm />
        <Link href="/" className="text-link">
          Back to home
        </Link>
      </section>
    </main>
  );
}
