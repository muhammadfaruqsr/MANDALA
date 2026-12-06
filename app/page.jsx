import { createClient } from "../../lib/supabaseServer";
import TambahPesertaForm from "./TambahPesertaForm";
import HapusButton from "./HapusButton";

export const dynamic = "force-dynamic";

const STATUS_LABEL = {
  aktif_asrama: { text: "Aktif di Asrama", color: "bg-sage/15 text-sage" },
  pulang_rumah: { text: "Pulang ke Rumah", color: "bg-gold/20 text-navy" },
  di_puskesmas: { text: "Di Puskesmas", color: "bg-blue/15 text-blue" },
  sedang_dirawat: { text: "Sedang Dirawat", color: "bg-red-100 text-red-600" },
};

export default async function PesertaDidikPage({ searchParams }) {
  const supabase = createClient();
  const q = searchParams?.q || "";
  const jenisKelamin = searchParams?.jk || "";
  const status = searchParams?.status || "";

  let query = supabase
    .from("peserta_didik")
    .select("id, nama_lengkap, nis_nisn, jenis_kelamin, status_keaktifan, status_keberadaan, wali_asuh:wali_asuh_id(nama_lengkap)")
    .order("nama_lengkap", { ascending: true });

  if (q) query = query.ilike("nama_lengkap", `%${q}%`);
  if (jenisKelamin) query = query.eq("jenis_kelamin", jenisKelamin);
  if (status) query = query.eq("status_keberadaan", status);

  const { data: list, error } = await query;

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Peserta Didik</h1>
          <p className="text-blue text-sm">Kelola data peserta didik asrama</p>
        </div>
        <TambahPesertaForm />
      </div>

      <form className="flex flex-wrap gap-3 bg-white rounded-xl2 shadow-soft p-4">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Cari nama..."
          className="border border-blue/30 rounded-lg px-3 py-2 text-sm flex-1 min-w-[160px]"
        />
        <select name="jk" defaultValue={jenisKelamin} className="border border-blue/30 rounded-lg px-3 py-2 text-sm">
          <option value="">Semua Jenis Kelamin</option>
          <option value="L">Laki-laki</option>
          <option value="P">Perempuan</option>
        </select>
        <select name="status" defaultValue={status} className="border border-blue/30 rounded-lg px-3 py-2 text-sm">
          <option value="">Semua Status</option>
          <option value="aktif_asrama">Aktif di Asrama</option>
          <option value="pulang_rumah">Pulang ke Rumah</option>
          <option value="di_puskesmas">Di Puskesmas</option>
          <option value="sedang_dirawat">Sedang Dirawat</option>
        </select>
        <button className="bg-navy text-white rounded-lg px-4 py-2 text-sm">Filter</button>
      </form>

      {error && <p className="text-red-600 text-sm">Gagal memuat data: {error.message}</p>}

      {!error && (!list || list.length === 0) && (
        <div className="bg-white rounded-xl2 shadow-soft p-10 text-center text-blue">
          <div className="text-4xl mb-2">🧒</div>
          Belum ada data peserta didik. Tambahkan data pertama di atas.
        </div>
      )}

      {/* Desktop: tabel */}
      {list && list.length > 0 && (
        <div className="hidden md:block bg-white rounded-xl2 shadow-soft overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-navy/5 text-navy text-left">
              <tr>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">NIS/NISN</th>
                <th className="px-4 py-3">JK</th>
                <th className="px-4 py-3">Wali Asuh</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-t border-blue/10">
                  <td className="px-4 py-3 font-medium text-navy">{p.nama_lengkap}</td>
                  <td className="px-4 py-3 text-blue">{p.nis_nisn || "-"}</td>
                  <td className="px-4 py-3">{p.jenis_kelamin}</td>
                  <td className="px-4 py-3 text-blue">{p.wali_asuh?.nama_lengkap || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${STATUS_LABEL[p.status_keberadaan]?.color}`}>
                      {STATUS_LABEL[p.status_keberadaan]?.text}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <HapusButton id={p.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Mobile: kartu */}
      {list && list.length > 0 && (
        <div className="md:hidden space-y-3">
          {list.map((p) => (
            <div key={p.id} className="bg-white rounded-xl2 shadow-soft p-4 flex justify-between items-start">
              <div>
                <div className="font-medium text-navy">{p.nama_lengkap}</div>
                <div className="text-xs text-blue">{p.nis_nisn || "-"} · {p.jenis_kelamin}</div>
                <span className={`inline-block mt-2 px-2 py-1 rounded-full text-xs ${STATUS_LABEL[p.status_keberadaan]?.color}`}>
                  {STATUS_LABEL[p.status_keberadaan]?.text}
                </span>
              </div>
              <HapusButton id={p.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
