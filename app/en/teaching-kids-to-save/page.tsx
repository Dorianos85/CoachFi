import { SavingGuide } from "@/components/SavingGuide";
import { guideMetadata } from "@/lib/seo";

export const metadata = guideMetadata("en");
export default function EnglishSavingGuide() {
  return <SavingGuide lang="en" />;
}
