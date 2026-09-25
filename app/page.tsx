import { Act1Hero } from "@/components/acts/Act1Hero";
import { Act2Showcase } from "@/components/acts/Act2Showcase";
import { Act3Craft } from "@/components/acts/Act3Craft";
import { Act4Visit } from "@/components/acts/Act4Visit";
import { CustomCakeCta } from "@/components/acts/CustomCakeCta";
import { FeatureStrip } from "@/components/acts/FeatureStrip";
import { InstagramCta } from "@/components/acts/InstagramCta";
import { MenuHighlights } from "@/components/acts/MenuHighlights";
import { OfferCard } from "@/components/acts/OfferCard";
import { Footer } from "@/components/layout/Footer";
import { PhotoBand } from "@/components/visual/PhotoBand";
import { VideoBanner } from "@/components/visual/VideoBanner";

export default function Home() {
  return (
    <main>
      <VideoBanner />
      <Act1Hero />
      <OfferCard />
      <FeatureStrip />
      <Act2Showcase />
      <MenuHighlights />
      <PhotoBand />
      <CustomCakeCta />
      <Act3Craft />
      <InstagramCta />
      <Act4Visit />
      <Footer />
    </main>
  );
}
