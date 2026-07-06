import { ShineBorder, PricingCard } from "@/components/ui/shine-border";
import { FloatingShapes } from "@/components/ui/floating-shapes";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Check } from "lucide-react";
import Link from "next/link";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-void text-foreground flex flex-col items-center justify-center p-6 sm:p-12 relative overflow-hidden">
      <FloatingShapes />
      
      {/* Top Navigation */}
      <div className="w-full max-w-6xl flex justify-between items-center mb-12 z-10">
        <Link href="/humanizer.html" className="text-2xl font-black font-outfit uppercase tracking-wider text-white hover:text-neon-yellow transition-colors flex items-center gap-2">
          <span className="text-neon-pink">⚡</span> DEF BOT
        </Link>
        <Link href="/humanizer.html">
          <Button variant="outline" className="font-outfit uppercase font-bold tracking-wider">
            ← Back to Tool
          </Button>
        </Link>
      </div>

      <div className="text-center mb-16 z-10 max-w-4xl">
        <h1 className="text-5xl sm:text-7xl font-black font-outfit uppercase tracking-tight mb-6 text-white drop-shadow-[4px_4px_0px_#7B2FFF]">
          UNLEASH <span className="text-gradient-dopamine drop-shadow-[4px_4px_0px_#FF3AF2]">FULL POWER</span> ⚡
        </h1>
        <p className="text-neon-cyan font-bold text-xl sm:text-2xl max-w-2xl mx-auto uppercase tracking-wide">
          Bypass GPTZero, Turnitin & Originality.ai 100% of the time. Choose your weapon below!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full z-10 items-stretch">
        {/* Starter Plan */}
        <Card variant="dopamine" className="relative h-full rounded-3xl p-8 gap-8 border-4 border-neon-purple bg-void/90 shadow-stacked-neon-pink flex flex-col justify-between">
          <div>
            <CardHeader className="p-0 mb-8">
              <CardTitle className="text-3xl font-black font-outfit uppercase tracking-wide text-white drop-shadow-[2px_2px_0px_#7B2FFF] mb-2">
                Starter
              </CardTitle>
              <CardDescription className="text-base font-bold text-neon-cyan">
                Perfect for testing the waters and casual AI humanizing.
              </CardDescription>
            </CardHeader>

            <div className="flex items-baseline gap-2 mb-8">
              <span className="text-white text-6xl font-black font-outfit drop-shadow-[3px_3px_0px_#7B2FFF]">
                $0
              </span>
              <span className="text-neon-purple text-lg font-bold uppercase tracking-wider">
                /forever
              </span>
            </div>

            <Separator className="bg-neon-purple/40 h-0.5 mb-8" />

            <ul className="flex flex-col gap-4">
              {[
                "4 Free Uses per 30 hours",
                "270 Words per request",
                "Standard AI Humanization",
                "Basic Grammar & Tone checks",
              ].map((feature, idx) => (
                <li key={idx} className="flex items-center gap-3 text-lg font-bold text-white py-2 border-b-2 border-dashed border-neon-purple/30 last:border-none">
                  <Check className="size-6 text-neon-cyan shrink-0 drop-shadow-[1px_1px_0px_#7B2FFF]" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <Link href="/humanizer.html" className="w-full mt-8 block">
            <Button variant="secondary" className="w-full h-14 text-lg font-black tracking-widest uppercase">
              Start Free
            </Button>
          </Link>
        </Card>

        {/* Pro Plan */}
        <Card variant="dopamine" className="relative h-full rounded-3xl p-8 gap-8 border-4 border-neon-pink bg-void/90 shadow-stacked-neon-cyan flex flex-col justify-between">
          <div>
            <CardHeader className="p-0 mb-8">
              <CardTitle className="text-3xl font-black font-outfit uppercase tracking-wide text-white drop-shadow-[2px_2px_0px_#FF3AF2] mb-2">
                Pro
              </CardTitle>
              <CardDescription className="text-base font-bold text-neon-yellow">
                For students and creators who need regular AI detection bypassing.
              </CardDescription>
            </CardHeader>

            <div className="flex items-baseline gap-2 mb-8">
              <span className="text-neon-pink text-6xl font-black font-outfit drop-shadow-[3px_3px_0px_#00F5D4]">
                $19
              </span>
              <span className="text-neon-cyan text-lg font-bold uppercase tracking-wider">
                /month
              </span>
            </div>

            <Separator className="bg-neon-pink/40 h-0.5 mb-8" />

            <ul className="flex flex-col gap-4">
              {[
                "50,000 Words per month",
                "Unlimited words per request",
                "Advanced AI Detection Bypass",
                "All Tone & Grammar modes",
                "24/7 Priority Email Support",
              ].map((feature, idx) => (
                <li key={idx} className="flex items-center gap-3 text-lg font-bold text-white py-2 border-b-2 border-dashed border-neon-pink/30 last:border-none">
                  <Check className="size-6 text-neon-yellow shrink-0 drop-shadow-[1px_1px_0px_#FF3AF2]" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <Button variant="default" className="w-full h-14 text-lg font-black tracking-widest uppercase mt-8">
            Get Pro Now
          </Button>
        </Card>

        {/* Pro Plus Plan (With ShineBorder) */}
        <div className="h-full">
          <ShineBorder borderWidth={4} duration={3} gradient="from-[#FF3AF2] via-[#FFE600] to-[#00F5D4]" className="h-full">
            <PricingCard
              plan_name="Pro Plus"
              plan_descp="Scale with confidence using unlimited humanizing and priority growth guidance."
              plan_price={38}
              plan_feature={[
                "Unlimited Words per month",
                "100% Turnitin & GPTZero Bypass",
                "Ultra-fast processing speed",
                "Private Discord & priority VIP support",
                "Custom AI writing style training",
              ]}
            />
          </ShineBorder>
        </div>
      </div>
    </div>
  );
}
