import type { Metadata } from "next";
import { DsaHome } from "@/components/code/dsa-home";
import { PublicFrame } from "@/components/public-frame";
import { getCurrentUser } from "@/lib/auth";
import { CODE_SUMMARIES, solvedCode } from "@/lib/judge/account";

export const metadata: Metadata = {
  title: "DSA warm-ups · LYFF",
  description:
    "Three coding interview questions a day. Write C++, Python or Java in the browser and get it checked on the spot.",
};

export default async function DsaPage() {
  const user = await getCurrentUser();
  return (
    <PublicFrame signedIn={!!user}>
      <DsaHome signedIn={!!user} problems={CODE_SUMMARIES} account={user ? await solvedCode(user.id) : {}} />
    </PublicFrame>
  );
}
