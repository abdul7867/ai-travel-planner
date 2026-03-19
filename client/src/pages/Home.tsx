import { CallToAction } from "@/components/solar/ui/CallToAction";
import FeatureDivider from "@/components/solar/ui/FeatureDivider";
import Features from "@/components/solar/ui/Features";
import { Hero } from "@/components/solar/ui/Hero";
import { Map } from "@/components/solar/ui/Map/Map";
import { SolarAnalytics } from "@/components/solar/ui/SolarAnalytics";
import Testimonial from "@/components/solar/ui/Testimonial";

export default function Home() {
  return (
    <main className="relative mx-auto flex flex-col">
      <div className="pt-24 sm:pt-32">
        <Hero />
      </div>
      <div className="mt-52 px-4 xl:px-0">
        <Features />
      </div>
      <div className="mt-32 px-4 xl:px-0">
        <Testimonial />
      </div>
      <FeatureDivider className="my-16 max-w-6xl mx-auto block" />
      <div className="px-4 xl:px-0">
        <Map />
      </div>
      <FeatureDivider className="my-16 max-w-6xl mx-auto block" />
      <div className="mt-12 mb-40 px-4 xl:px-0">
        <SolarAnalytics />
      </div>
      <div className="mt-10 mb-40 px-4 xl:px-0">
        <CallToAction />
      </div>
    </main>
  );
}
