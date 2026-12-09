"use client";

export default function ConsoleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-zinc-200 bg-white p-6 text-center">
      <p className="text-sm text-zinc-700">ไม่สามารถเปิดหน้านี้ได้ หรือคุณไม่มีสิทธิ์เข้าถึง</p>
      <p className="mt-1 text-sm text-zinc-500">
        This page could not be opened, or your role cannot see it.
      </p>
      {error.digest && <p className="mt-2 text-xs text-zinc-400">Ref {error.digest.slice(0, 8)}</p>}
      <button
        onClick={reset}
        className="mt-4 rounded-md border border-zinc-200 px-4 py-2 text-sm hover:bg-zinc-50"
      >
        ลองใหม่ / Try again
      </button>
    </div>
  );
}
