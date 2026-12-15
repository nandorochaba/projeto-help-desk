import { SlidingAuthCard } from "@/components/auth/SlidingAuthCard";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const params = await searchParams;

  return (
    <SlidingAuthCard
      initialMode="login"
      redirectTo={params.redirect}
      demoEmail={process.env.NEXT_PUBLIC_DEMO_EMAIL}
      demoPassword={process.env.NEXT_PUBLIC_DEMO_PASSWORD}
    />
  );
}
