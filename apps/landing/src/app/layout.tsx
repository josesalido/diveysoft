import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Divey | Software para centros de buceo",
  description:
    "Landing estática de Divey para centros de buceo, basada en el diseño visual aprobado.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
