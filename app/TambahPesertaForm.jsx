"use client";

import { useState, useTransition } from "react";
import { tambahPesertaDidik } from "./actions";

export default function TambahPesertaForm() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData) => {
    setError("");
    startTransition(async () => {
      const res = await tambahPesertaDidik(formData);
      if (res?.error) {
        setError(res.error);
      } else {
        setOpen(false);
      }
    });
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="bg-navy text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-navy/90"
      >
        + Tambah Peserta Didik
      </button>

      {open && (
        <div className="fixed inset-0 bg-navy/40 flex items-center justify-center z-50 p-4">
          <form
            action={handleSubmit}
            className="bg-white rounded-xl2 shadow-soft p-6 w-full max-w-md space-y-3 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-lg font-semibold text-navy">Tambah Peserta Didik</h2>
            {error && <p className="text-red-600 text-sm">{error}</p>}

            <div>
              <label className="text-sm text-navy">Nama Lengkap *</label>
              <input name="nama_lengkap" required className="w-full border border-blue/30 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-sm text-navy">NIS/NISN</label>
              <input name="nis_nisn" className="w-full border border-blue/30 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-sm text-navy">Jenis Kelamin *</label>
              <select name="jenis_kelamin" required className="w-full border border-blue/30 rounded-lg px-3 py-2 text-sm">
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-navy">Tempat Lahir</label>
                <input name="tempat_lahir" className="w-full border border-blue/30 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-sm text-navy">Tanggal Lahir</label>
                <input type="date" name="tanggal_lahir" className="w-full border border-blue/30 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-sm text-navy">Alamat/Asal Daerah</label>
              <input name="alamat_asal" className="w-full border border-blue/30 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-sm text-navy">Nomor Kontak Keluarga</label>
              <input name="nomor_kontak_keluarga" className="w-full border border-blue/30 rounded-lg px-3 py-2 text-sm" />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 border border-blue/30 text-navy rounded-lg py-2 text-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="flex-1 bg-navy text-white rounded-lg py-2 text-sm disabled:opacity-60"
              >
                {isPending ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
