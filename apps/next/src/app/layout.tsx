import "../index.css";
import type { ReactNode } from "react";
export const metadata = { title: "HelloWorld" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
