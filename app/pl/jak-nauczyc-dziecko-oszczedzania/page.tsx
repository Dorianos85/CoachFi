import { SavingGuide } from "@/components/SavingGuide";
import { guideMetadata } from "@/lib/seo";

export const metadata = guideMetadata("pl");
export default function PolishSavingGuide() {
  return <SavingGuide lang="pl" />;
}
