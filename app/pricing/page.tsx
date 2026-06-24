import ShineBorderDemo from "@/components/ui/shine-border";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-muted-foreground text-lg max-w-xl">
          Upgrade to unlock premium features, templates, and strategy guidance.
        </p>
      </div>
      <div className="max-w-sm w-full">
        <ShineBorderDemo />
      </div>
    </div>
  );
}
