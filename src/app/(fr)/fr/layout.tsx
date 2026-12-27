import type { ReactNode } from "react";
import { RootShell } from "@/components/RootShell";
import { buildMetadata, viewport } from "@/lib/seo";

export const metadata = buildMetadata("fr");
export { viewport };

export default function FrenchLayout({ children }: { children: ReactNode }) {
  return <RootShell lang="fr">{children}</RootShell>;
}
