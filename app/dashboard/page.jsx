import { createClient } from "../../lib/supabaseServer";
import StatCard from "../../components/StatCard";
import StatusChart from "../../components/StatusChart";

export const dynamic = "force-dynamic"; // selalu ambil data terbaru, jangan di-cache

async function getStats() {
  const supabase = createClient();

  const [
    { count: totalPesertaDidik },
    { count: aktif },
    { count: nonaktif },
    { count: aktifAsrama },
    { count: pulangRumah },
    { count: diPuskesmas },
    { count: sedangDirawat },
    { data: kamarList },
    { data: inventarisList },
  ] = await Promise.all([
    supabase.from("peserta_didik").select("*", { count: "exact", head: true }),
    supabase.from("peserta_didik").select("*", { count: "exact", head: true }).eq("status_keaktifan", "aktif"),
    supabase.from("peserta_didik").select("*", { count: "exact", head: true }).eq("status_keaktifan", "nonaktif"),
    supabase.from("peserta_didik").select("*", { count: "exact", head: true }).eq("status_keberadaan", "aktif_asrama"),
    supabase.from("peserta_didik").select("*", { count: "exact", head: true }).eq("status_keberadaan", "pulang_rumah"),
    supabase.from("peserta_didik").select("*", { count: "exact", head: true }).eq("status_keberadaan", "di_puskesmas"),
    supabase.from("peserta_didik").select("*", { count: "exact", head: true }).eq("status_keberadaan", "sedang_dirawat"),
    supabase.from("kamar").select("id, kapasitas"),
    supabase.from("inventaris").select("jumlah_total, jumlah_baik, jumlah_rusak_ringan, jumlah_rusak_berat, jumlah_tidak_tersedia"),
  ]);

  const { count: totalPenghuniAktif } = await supabase
    .from("peserta_didik")
    .select("*", { count: "exact", head: true })
    .eq("status_keaktifan", "aktif")
    .not("tempat_tidur_id", "is", null);

  const totalKamar = kamarList?.length ?? 0;
  const totalKapasitas = (kamarList ?? []).reduce((a, k) => a + (k.kapasitas || 0), 0);
  const totalPenghuni = totalPenghuniAktif ?? 0;
  const kamarTerisi = totalPenghuni > 0 ? Math.min(totalKamar, totalPenghuni) : 0; // estimasi kasar; detail per-kamar ada di modul Kamar
  const kamarKosong = Math.max(totalKamar - kamarTerisi, 0);

  const inv = (inventarisList ?? []).reduce(
    (acc, i) => ({
      total: acc.total + (i.jumlah_total || 0),
      baik: acc.baik + (i.jumlah_baik || 0),
      ringan: acc.ringan + (i.jumlah_rusak_ringan || 0),
      berat: acc.berat + (i.jumlah_rusak_berat || 0),
      tidakTersedia: acc.tidakTersedia + (i.jumlah_tidak_tersedia || 0),
    }),
    { total: 0, baik: 0, ringan: 0, berat: 0, tidakTersedia: 0 }
  );

  return {
    pesertaDidik: { total: totalPesertaDidik ?? 0, aktif: aktif ?? 0, nonaktif: nonaktif ?? 0 },
    keberadaan: {
      aktifAsrama: aktifAsrama ?? 0,
      pulangRumah: pulangRumah ?? 0,
      diPuskesmas: diPuskesmas ?? 0,
      sedangDirawat: sedangDirawat ?? 0,
    },
    kamar: { total: totalKamar, terisi: kamarTerisi, kosong: kamarKosong, kapasitas: totalKapasitas, penghuni: totalPenghuni },
    inventaris: inv,
  };
}

export default async function DashboardPage() {
  const stats = await getStats();

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-navy">Dashboard</h1>
        <p className="text-blue text-sm">Ringkasan kondisi asrama saat ini</p>
      </div>

      <section>
        <h2 className="text-sm font-semibold text-navy/70 uppercase tracking-wide mb-3">Peserta Didik</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard label="Total Peserta Didik" value={stats.pesertaDidik.total} color="navy" />
          <StatCard label="Aktif" value={stats.pesertaDidik.aktif} color="sage" />
          <StatCard label="Nonaktif" value={stats.pesertaDidik.nonaktif} color="blue" />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-navy/70 uppercase tracking-wide mb-3">Keberadaan</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Aktif di Asrama" value={stats.keberadaan.aktifAsrama} color="sage" />
          <StatCard label="Pulang ke Rumah" value={stats.keberadaan.pulangRumah} color="gold" />
          <StatCard label="Di Puskesmas" value={stats.keberadaan.diPuskesmas} color="blue" />
          <StatCard label="Sedang Dirawat" value={stats.keberadaan.sedangDirawat} color="navy" />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-navy/70 uppercase tracking-wide mb-3">Kamar</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard label="Total Kamar" value={stats.kamar.total} color="navy" />
          <StatCard label="Terisi" value={stats.kamar.terisi} color="sage" />
          <StatCard label="Kosong" value={stats.kamar.kosong} color="blue" />
          <StatCard label="Kapasitas" value={stats.kamar.kapasitas} color="gold" />
          <StatCard label="Penghuni" value={stats.kamar.penghuni} color="navy" />
        </div>
        <p className="text-xs text-blue/70 mt-2">
          *Jumlah kamar terisi di sini estimasi ringkas; rincian per kamar ada di modul Kamar.
        </p>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-navy/70 uppercase tracking-wide mb-3">Inventaris</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <StatCard label="Total Barang" value={stats.inventaris.total} color="navy" />
          <StatCard label="Kondisi Baik" value={stats.inventaris.baik} color="sage" />
          <StatCard label="Rusak Ringan" value={stats.inventaris.ringan} color="gold" />
          <StatCard label="Rusak Berat" value={stats.inventaris.berat} color="blue" />
          <StatCard label="Tidak Tersedia" value={stats.inventaris.tidakTersedia} color="navy" />
        </div>
        <StatusChart data={stats} />
      </section>
    </div>
  );
}
