import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

export default function Activation() {
  const router = useRouter();
  const { token_id } = router.query;
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!token_id) return;

    fetch(`/api/activations/${token_id}`, { method: "PATCH" })
      .then(async (res) => {
        if (res.ok) return setStatus("success");
        const body = await res.json();
        setStatus(body.status_code === 404 ? "invalid" : "error");
      })
      .catch(() => setStatus("error"));
  }, [token_id]);

  return (
    <main className="flex-1 flex flex-col justify-center items-center bg-neutral-50">
      <div className="w-full max-w-sm bg-white rounded-xl border border-neutral-200 p-8 shadow-sm text-center">
        {status === "loading" && (
          <p className="text-neutral-400 text-sm">Activating your account…</p>
        )}

        {status === "success" && (
          <>
            <h1 className="text-2xl font-bold text-neutral-800 mb-2">
              Account activated!
            </h1>
            <p className="text-neutral-500 text-sm mb-6">
              Your account is ready. You can now sign in.
            </p>
            <Link
              href="/login"
              className="inline-block rounded-lg bg-neutral-800 px-5 py-2 text-sm font-semibold text-white hover:bg-neutral-700 transition"
            >
              Sign in
            </Link>
          </>
        )}

        {status === "invalid" && (
          <>
            <h1 className="text-2xl font-bold text-neutral-800 mb-2">
              Invalid link
            </h1>
            <p className="text-neutral-500 text-sm">
              This activation link is invalid or has already expired. Register
              again to receive a new one.
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="text-2xl font-bold text-neutral-800 mb-2">
              Something went wrong
            </h1>
            <p className="text-neutral-500 text-sm">
              Could not activate your account. Try again later.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
