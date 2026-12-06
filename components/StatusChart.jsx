"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const PALETTE = ["#173D66", "#6489AD", "#E6C477", "#4F8B72"];

function MiniPie({ title, data }) {
  return (
    <div className="bg-white rounded-xl2 shadow-soft p-4">
      <div className="text-sm font-medium text-navy mb-2">{title}</div>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={40} outerRadius={70} paddingAngle={2}>
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" height={24} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function StatusChart({ data }) {
  const keberadaanData = [
    { name: "Aktif di Asrama", value: data.keberadaan.aktifAsrama },
    { name: "Pulang ke Rumah", value: data.keberadaan.pulangRumah },
    { name: "Di Puskesmas", value: data.keberadaan.diPuskesmas },
    { name: "Sedang Dirawat", value: data.keberadaan.sedangDirawat },
  ];

  const kamarData = [
    { name: "Terisi", value: data.kamar.terisi },
    { name: "Kosong", value: data.kamar.kosong },
  ];

  const inventarisData = [
    { name: "Baik", value: data.inventaris.baik },
    { name: "Rusak Ringan", value: data.inventaris.ringan },
    { name: "Rusak Berat", value: data.inventaris.berat },
    { name: "Tidak Tersedia", value: data.inventaris.tidakTersedia },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <MiniPie title="Distribusi Status Keberadaan" data={keberadaanData} />
      <MiniPie title="Keterisian Kamar" data={kamarData} />
      <MiniPie title="Kondisi Inventaris" data={inventarisData} />
    </div>
  );
}
