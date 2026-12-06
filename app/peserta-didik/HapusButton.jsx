"use client";

import { useTransition } from "react";
import { hapusPesertaDidik } from "./actions";

export default function HapusButton({ id }) {
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    if (!confirm("Yakin ingin menghapus data peserta didik ini? Tindakan ini tidak dapat dibatalkan.")) return;
    startTransition(() => hapusPesertaDidik(id));
  };

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="text-red-500 text-xs font-medium hover:underline disabled:opacity-50"
    >
      {isPending ? "..." : "Hapus"}
    </button>
  );
}
