import { ReactNode } from "react";
import { Footer } from "./landing/Footer";
import { Navbar } from "./landing/Navbar";

type LayoutProps = {
  children: ReactNode;
};

export function Layout({ children }: LayoutProps) {
  return (
    <div className="relative min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-white transition-colors duration-300">
      <div className="pointer-events-none fixed inset-0 light-ambient dark:hidden" aria-hidden />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-1/2 light-ambient-bottom dark:hidden" aria-hidden />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
