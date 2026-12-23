import { Figtree, Sora } from "next/font/google";
import ToastProvider from "@/components/ToastProvider";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "RoktoSetu - Blood Donation Platform",
    template: "%s | RoktoSetu",
  },
  description:
    "RoktoSetu connects blood donors with people in need across Bangladesh. Find donors, create or accept donation requests, and support the cause.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${sora.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-base-200 font-sans text-base-content">
        <ToastProvider />
        {children}
      </body>
    </html>
  );
}
