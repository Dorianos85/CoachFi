import HomeDashboard from "./HomeDashboard";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata = pageMetadata("/", publicPages["/"].title, publicPages["/"].description);

export default function HomePage() {
  return <HomeDashboard />;
}
