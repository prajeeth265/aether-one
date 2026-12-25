import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "AETHER ONE — Beyond The Ordinary | Spatial Audio Experience",
  description:
    "Experience innovation through a different dimension. An immersive 3D scroll-driven product launch film for the AETHER ONE flagship spatial audio headset, crafted by Prajeeth Ramanna.",
  authors: [{ name: "Prajeeth Ramanna" }],
  creator: "Prajeeth Ramanna",
  publisher: "Prajeeth Ramanna",
  keywords: [
    "Aether One",
    "Spatial Audio",
    "3D Experience",
    "WebGL",
    "Three.js",
    "Prajeeth Ramanna",
  ],
  openGraph: {
    title: "AETHER ONE — Beyond The Ordinary",
    description:
      "Experience innovation through a different dimension. Interactive 3D spatial audio showcase created by Prajeeth Ramanna.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AETHER ONE — Beyond The Ordinary",
    description:
      "An immersive 3D scroll-controlled spatial audio experience by Prajeeth Ramanna.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} dark scroll-smooth`}
    >
      <body className="bg-[#050507] font-sans text-white antialiased selection:bg-[#00e5ff]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
