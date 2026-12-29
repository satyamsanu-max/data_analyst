import { requireUserPage } from "@/lib/auth";
import { Warmup } from "@/components/warmup/practice";

export default async function WarmupPage() {
  await requireUserPage("/warmup");
  return <Warmup signedIn />;
}
