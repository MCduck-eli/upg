import { Showcase } from "@/components/showcase/showcase";
import { AboutSection } from "@/components/site/about-section";
import { BrandLogo } from "@/components/site/brand-logo";
import { SiteHeader } from "@/components/site/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader logo={<BrandLogo />} />
      <main>
        <Showcase />
        <AboutSection />
      </main>
    </>
  );
}
