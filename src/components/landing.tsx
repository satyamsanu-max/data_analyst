import { prisma } from "@/lib/db";
import { CURRENT_QUESTIONS } from "@/lib/retired";
import { PublicHeader } from "./public-header";
import { Warmup } from "./warmup/practice";
import { TrackSampler } from "./landing-hero";

export async function Landing() {
  const count = await prisma.question.count({ where: CURRENT_QUESTIONS });
  return (
    <>
      <PublicHeader />
      <main className="wrap pb-12 pt-6 sm:pt-8">
        <Warmup count={count} tracks={<TrackSampler />} />
      </main>
      <footer className="border-t">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-7 text-sm text-muted-foreground">
          <span>LYFF · Late Your Fate Forward</span>
          <span className="flex gap-5">
            <a href="/support#support" className="hover:text-foreground">
              Support the developer
            </a>
            <a className="hover:text-foreground" href="/support#contact">
              Contact
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}
