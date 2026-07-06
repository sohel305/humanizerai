import { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Check, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

/* ============================= */
/* ShineBorder (Reusable Wrapper) */
/* ============================= */

type ShineBorderProps = {
  children: ReactNode;
  className?: string;
  borderWidth?: number;
  duration?: number;
  gradient?: string;
};

export const ShineBorder = ({
  children,
  className,
  borderWidth = 4,
  duration = 3,
  gradient = "from-[#FF3AF2] via-[#7B2FFF] to-[#00F5D4]",
}: ShineBorderProps) => {
  return (
    <div
      className={cn("relative rounded-3xl shadow-stacked-neon-pink transition-transform duration-300 hover:-translate-y-2 hover:scale-[1.02]", className)}
      style={{ padding: borderWidth }}
    >
      {/* Animated Gradient Layer */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden">
        <div
          className={cn(
            "absolute -inset-full blur-md animate-spin bg-[conic-gradient(var(--tw-gradient-stops))]",
            gradient
          )}
          style={{ animationDuration: `${duration}s` }}
        />
      </div>

      {/* Content Layer */}
      <div className="relative rounded-3xl bg-void/95">
        {children}
      </div>
    </div>
  );
};

/* ============================= */
/* Pricing Card */
/* ============================= */

type PricingPlan = {
  plan_name: string;
  plan_descp: string;
  plan_price: number;
  plan_feature: string[];
};

export const pricingData: PricingPlan = {
  plan_name: "Pro Plus",
  plan_descp:
    "Scale with confidence using premium blocks, templates, and included strategy guidance.",
  plan_price: 38,
  plan_feature: [
    "Everything in Pro",
    "Unlimited AI Humanizations",
    "Bypass Turnitin & GPTZero 100%",
    "Private Discord & priority support",
    "Monthly strategy & growth sessions",
  ],
};

export const PricingCard = ({
  plan_name,
  plan_descp,
  plan_price,
  plan_feature,
}: PricingPlan) => {
  return (
    <Card variant="dopamine" className="relative h-full rounded-3xl p-8 gap-8 border-4 border-neon-cyan bg-void/90 shadow-stacked-neon-yellow">
      <CardHeader className="p-0">
        <div className="flex flex-col gap-4 self-stretch">
          <div className="flex items-center justify-between">
            <CardTitle className="text-3xl font-black font-outfit uppercase tracking-wide text-white drop-shadow-[2px_2px_0px_#FF3AF2]">
              {plan_name}
            </CardTitle>
            <Badge className="bg-neon-yellow text-void border-2 border-neon-pink shadow-[3px_3px_0px_#7B2FFF] font-bangers text-lg px-4 py-1 tracking-wider uppercase hover:scale-105 transition-transform flex items-center gap-1.5">
              <Flame className="size-5 text-neon-orange fill-neon-orange animate-pulse" /> RECOMMENDED
            </Badge>
          </div>
          <CardDescription className="text-base font-bold text-neon-purple max-w-2xl">
            {plan_descp}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col flex-1 gap-8 p-0">
        <div className="flex items-baseline gap-2">
          <span className="text-neon-yellow text-6xl font-black font-outfit drop-shadow-[3px_3px_0px_#7B2FFF]">
            ${plan_price}
          </span>
          <span className="text-neon-cyan text-lg font-bold uppercase tracking-wider">
            /month
          </span>
        </div>

        <Separator className="bg-neon-pink/40 h-0.5" />

        <ul className="flex flex-col gap-4 flex-1">
          {plan_feature.map((feature, idx) => (
            <li
              key={idx}
              className="flex items-center gap-3 text-lg font-bold text-white py-2 border-b-2 border-dashed border-neon-pink/30 last:border-none"
            >
              <Check className="size-6 text-neon-cyan shrink-0 drop-shadow-[1px_1px_0px_#FF3AF2]" />
              {feature}
            </li>
          ))}
        </ul>

        <Button variant="neon" className="w-full h-14 text-lg font-black tracking-widest uppercase">
          Get started
        </Button>
      </CardContent>
    </Card>
  );
};

/* ============================= */
/* Demo */
/* ============================= */

export default function ShineBorderDemo() {
  return (
    <ShineBorder
      borderWidth={4}
      duration={3}
      gradient="from-[#FF3AF2] via-[#7B2FFF] to-[#00F5D4]"
      className="w-full"
    >
      <PricingCard {...pricingData} />
    </ShineBorder>
  );
}
