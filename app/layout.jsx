import "./globals.css";
import NavShell from "../components/NavShell";

export const metadata = {
  title: "MANDALA - Manajemen Asrama",
  description: "Manajemen Data dan Aktivitas Asrama Sekolah Rakyat",
  manifest: "/manifest.json",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="bg-warmwhite min-h-screen">
        <NavShell>{children}</NavShell>
      </body>
    </html>
  );
}
