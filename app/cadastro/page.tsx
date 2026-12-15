import { SlidingAuthCard } from "@/components/auth/SlidingAuthCard";

export default function CadastroPage() {
  return (
    <SlidingAuthCard
      initialMode="register"
      demoEmail={process.env.NEXT_PUBLIC_DEMO_EMAIL}
      demoPassword={process.env.NEXT_PUBLIC_DEMO_PASSWORD}
    />
  );
}
