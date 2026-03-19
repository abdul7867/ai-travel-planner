import {
  RiDropFill,
  RiNavigationFill,
  RiPieChartFill,
  RiRobot3Fill,
} from "@remixicon/react"
import { Divider } from "../Divider"
import AnalyticsIllustration from "./AnalyticsIllustration"
import { StickerCard } from "./StickerCard"

export function SolarAnalytics() {
  return (
    <section
      aria-labelledby="solar-analytics"
      className="relative mx-auto w-full max-w-6xl overflow-hidden"
    >
      <div>
        <h2
          id="solar-analytics"
          className="relative scroll-my-24 text-lg font-semibold tracking-tight text-orange-500"
        >
          Travel Intelligence
          <div className="absolute top-1 -left-[8px] h-5 w-[3px] rounded-r-sm bg-orange-500" />
        </h2>
        <p className="mt-2 max-w-lg text-3xl font-semibold tracking-tighter text-balance text-gray-900 md:text-4xl">
          Turn destination data into perfect trips with real-time insights
        </p>
      </div>
      <div className="*:pointer-events-none">
        <AnalyticsIllustration />
      </div>
      <Divider className="mt-0"></Divider>
      <div className="grid grid-cols-1 grid-rows-2 gap-6 md:grid-cols-4 md:grid-rows-1">
        <StickerCard
          Icon={RiNavigationFill}
          title="Smart Navigation"
          description="Integrated maps that guide you through every destination effortlessly."
        />
        <StickerCard
          Icon={RiRobot3Fill}
          title="AI Curation"
          description="Proprietary agents that identify the best activities and timings for you."
        />
        <StickerCard
          Icon={RiDropFill}
          title="Dynamic Budgeting"
          description="Automated expense tracking and optimization for every trip."
        />
        <StickerCard
          Icon={RiPieChartFill}
          title="Journey Analytics"
          description="Advanced platform that predicts wait times and peak hours."
        />
      </div>
    </section>
  )
}
