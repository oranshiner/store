import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { CATEGORIES, bricklinkImageUrl, isCategorySlug } from "@/lib/categories";
import { getMinifigs } from "@/lib/minifigs";
import PostMinifigButton from "./PostMinifigButton";
import { removeMinifig } from "./actions";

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
  if (!isCategorySlug(slug)) {
    notFound();
  }

  const { name, prefix } = CATEGORIES[slug];
  const minifigs = await getMinifigs(slug);
  const currentEmail = session.user.email;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-6 sm:p-8">
      <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">
        ← Back to themes
      </Link>

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold sm:text-4xl">{name}</h1>
        <PostMinifigButton category={slug} prefix={prefix} />
      </div>

      {minifigs.length === 0 ? (
        <p className="mt-6 text-gray-500">
          No minifigures posted yet. Be the first — click “Post minifig”.
        </p>
      ) : (
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {minifigs.map((m) => {
            const isOwner = currentEmail && m.owner_email === currentEmail;
            return (
              <div
                key={m.id}
                className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                <div className="flex aspect-square items-center justify-center bg-gray-50 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={bricklinkImageUrl(m.item_id)}
                    alt={m.item_id}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <span className="font-mono text-sm font-semibold uppercase text-gray-900">
                    {m.item_id}
                  </span>
                  <span className="text-xs text-gray-500">
                    Posted by {m.owner_name ?? "a collector"}
                  </span>
                  {isOwner && (
                    <form action={removeMinifig} className="mt-2">
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="category" value={slug} />
                      <button
                        type="submit"
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </form>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
}
