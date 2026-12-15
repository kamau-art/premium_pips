import { Downloads } from "@/components/downloads";
import { EngineLogic } from "@/components/engine-logic";
import { Features } from "@/components/features";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { LiveTicker } from "@/components/live-ticker";
import { Pricing } from "@/components/pricing";
import { TradeLifecycle } from "@/components/trade-lifecycle";

export default function Home() {
  return (
    <>
      <LiveTicker />
      <Hero />
      <EngineLogic />
      <HowItWorks />
      <Features />
      <TradeLifecycle />
      <Pricing />
      <Downloads />
    </>
  );
}
