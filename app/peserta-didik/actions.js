"use server";

import { createClient } from "../../lib/supabaseServer";
import { revalidatePath } from "next/cache";

export async function tambahPesertaDidik(formData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Tidak terautentikasi.");

  const payload = {
    nama_lengkap: String(formData.get("nama_lengkap") || "").trim(),
    nis_nisn: formData.get("nis_nisn") || null,
    jenis_kelamin: formData.get("jenis_kelamin"),
    tempat_lahir: formData.get("tempat_lahir") || null,
    tanggal_lahir: formData.get("tanggal_lahir") || null,
    alamat_asal: formData.get("alamat_asal") || null,
    nomor_kontak_keluarga: formData.get("nomor_kontak_keluarga") || null,
  };

  if (!payload.nama_lengkap) {
    return { error: "Nama lengkap wajib diisi." };
  }
  if (!["L", "P"].includes(payload.jenis_kelamin)) {
    return { error: "Jenis kelamin tidak valid." };
  }

  const { data, error } = await supabase.from("peserta_didik").insert(payload).select().single();
  if (error) return { error: error.message };

  await supabase.from("audit_log").insert({
    user_id: user.id,
    aksi: "create",
    tabel: "peserta_didik",
    record_id: data.id,
    data_sesudahnya: payload,
  });

  revalidatePath("/peserta-didik");
  return { success: true };
}

export async function hapusPesertaDidik(id) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Tidak terautentikasi.");

  const { data: before } = await supabase.from("peserta_didik").select("*").eq("id", id).single();
  const { error } = await supabase.from("peserta_didik").delete().eq("id", id);
  if (error) return { error: error.message };

  await supabase.from("audit_log").insert({
    user_id: user.id,
    aksi: "delete",
    tabel: "peserta_didik",
    record_id: id,
    data_sebelumnya: before,
  });

  revalidatePath("/peserta-didik");
  return { success: true };
}
