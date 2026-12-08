import { Metadata } from "next";
import { PassesPageContent } from "@/components/pages/passes/components/PassesPageContent";

export const metadata: Metadata = {
  title: "Access",
  description:
    "Get your Kashi Yatra 2027 access - Yatri, Swarnim & Darbar tiers. Access Pro Nites, all events, merchandise & exclusive perks at IIT BHU's biggest fest.",
  keywords: [
    "Kashi Yatra access",
    "IIT BHU fest access",
    "pro nite access",
    "cultural fest access",
    "Kashi Yatra 2027 registration",
  ],
  openGraph: {
    title: "Get Your Kashi Yatra 2027 Access",
    description: "Yatri, Swarnim & Darbar access - Pro Nites, events, merchandise & more!",
  },
};

export default function PassesPage() {
  return <PassesPageContent />;
}
