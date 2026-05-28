import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";

// LEGO themes shown as a grid. Drop a real photo into
// public/images/categories/<image> to replace the placeholder.
const CATEGORIES = [
  { slug: "ninjago", name: "Ninjago", image: "/images/categories/ninjago.svg" },
  { slug: "super-heroes", name: "Super Heroes", image: "/images/categories/super-heroes.svg" },
  { slug: "star-wars", name: "Star Wars", image: "/images/categories/star-wars.svg" },
  { slug: "city", name: "City", image: "/images/categories/city.svg" },
];

export default async function Dashboard() {
  const session = await auth();

  // proxy.ts already guards this, but guard here too for safety.
  if (!session?.user) {
    redirect("/");
  }

  const name = session.user.name ?? "there";

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-6 sm:p-8">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {session.user.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={session.user.image}
              alt={name}
              className="h-10 w-10 rounded-full border"
            />
          )}
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">Hello {name} 👋</h1>
            <p className="text-sm text-gray-500">Pick a theme to browse minifigures.</p>
          </div>
        </div>

        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow-sm transition hover:bg-gray-50"
          >
            Sign out
          </button>
        </form>
      </header>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            href={`/category/${category.slug}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-md ring-1 ring-black/5 transition hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Image
              src={category.image}
              alt={category.name}
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/50 to-transparent p-4">
              <span className="text-lg font-bold text-white drop-shadow sm:text-xl">
                {category.name}
              </span>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}
