import type { ReactNode } from "react";
import { pageMetadata, publicPages } from "@/lib/seo";

const path = "/stories";
export const metadata = pageMetadata(path, publicPages[path].title, publicPages[path].description);

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
