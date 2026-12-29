import { notFound } from "next/navigation";
import { CATEGORY_FROM_SLUG } from "@/lib/utils";
import { PracticeBank, type Filters } from "@/components/practice-bank";

export const dynamic = "force-dynamic";
export default async function BankPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<Filters>;
}) {
  const { category } = await params;
  if (!Object.hasOwn(CATEGORY_FROM_SLUG, category)) notFound();
  return <PracticeBank category={CATEGORY_FROM_SLUG[category]} filters={await searchParams} />;
}
