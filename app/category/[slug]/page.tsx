import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";

const CATEGORY_NAMES: Record<string, string> = {
  ninjago: "Ninjago",
  "super-heroes": "Super Heroes",
  "star-wars": "Star Wars",
  city: "City",
};

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/");
  }

  const { slug } = await params;
  const name = CATEGORY_NAMES[slug];
  if (!name) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-6 sm:p-8">
      <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">
        ← Back to themes
      </Link>
      <h1 className="text-3xl font-bold sm:text-4xl">{name}</h1>
      <p className="text-gray-500">Minifigures for this theme are coming soon.</p>
    </main>
  );
}
