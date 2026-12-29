import { PracticeBank, type Filters } from "@/components/practice-bank";

export const dynamic = "force-dynamic";
export default async function PracticePage({ searchParams }: { searchParams: Promise<Filters> }) {
  return <PracticeBank filters={await searchParams} />;
}
