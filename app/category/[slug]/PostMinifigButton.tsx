"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { postMinifig, type PostState } from "./actions";
import type { CategorySlug } from "@/lib/categories";

export default function PostMinifigButton({
  category,
  prefix,
}: {
  category: CategorySlug;
  prefix: string;
}) {
  const [open, setOpen] = useState(false);

  // Bind the category into the server action so the form only sends the item id.
  const action = postMinifig.bind(null, category);
  const [state, formAction, pending] = useActionState<PostState, FormData>(
    action,
    {},
  );

  // Close the modal once a post succeeds.
  const wasPending = useRef(false);
  useEffect(() => {
    if (wasPending.current && state.success) {
      setOpen(false);
    }
    wasPending.current = pending;
  }, [state.success, pending]);

  // Case-insensitive HTML pattern, e.g. "njo" -> "[Nn][Jj][Oo]\d{4}".
  const inputPattern =
    prefix
      .split("")
      .map((c) => `[${c.toLowerCase()}${c.toUpperCase()}]`)
      .join("") + "\\d{4}";

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
      >
        + Post minifig
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-gray-900">Post a minifig</h2>
            <p className="mt-1 text-sm text-gray-500">
              Enter the BrickLink item id ({prefix} + 4 digits, e.g. {prefix}0001).
            </p>

            <form action={formAction} className="mt-4 flex flex-col gap-3">
              <input
                name="itemId"
                autoFocus
                required
                placeholder={`${prefix}0001`}
                pattern={inputPattern}
                title={`${prefix} followed by 4 digits, e.g. ${prefix}0001`}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 lowercase placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
              />

              {state.error && (
                <p className="text-sm text-red-600">{state.error}</p>
              )}

              <div className="mt-1 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {pending ? "Posting…" : "Post"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
