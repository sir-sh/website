import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { SiteNavigation } from "@/components/SiteNavigation";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: "Sir · Local workflows",
  description: "Run, inspect and share repeatable workflows on your own computer with Sir.",
  metadataBase: new URL("https://www.sir.sh"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={styles.paper}>
        <div className={styles.frame}>
          <header className={styles.header}>
            <div>
              <Link href="/" className={styles.wordmark}>sir.sh</Link>
            </div>
            <SiteNavigation />
            <Link href="/docs/QUICKSTART" className={styles.ink}>Install Sir <span aria-hidden="true">↗</span></Link>
          </header>
          <main className={styles.main}>{children}</main>
          <footer className={styles.footer}>
            <Link href="/" className={styles.wordmark}>sir.sh</Link>
            <SiteNavigation footer />
          </footer>
        </div>
      </body>
    </html>
  );
}
