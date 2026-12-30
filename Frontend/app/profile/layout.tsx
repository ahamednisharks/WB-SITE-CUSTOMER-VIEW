import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { ProfileShell } from "@/components/profile/ProfileShell";

export const metadata: Metadata = {
  // Private pages: nothing here for a search engine. `alternates` drops the home page's canonical link.
  robots: { index: false },
  alternates: {},
};

export default function ProfileLayout({ children }: LayoutProps<"/profile">) {
  return (
    <main>
      <ProfileShell>{children}</ProfileShell>
      <Footer />
    </main>
  );
}
