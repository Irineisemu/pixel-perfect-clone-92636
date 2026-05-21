import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "../../components/AppShell";
import { PricingSection } from "../../components/PricingSection";

export const Route = createFileRoute("/_authenticated/assinatura")({
  component: () => (
    <AppShell route="assinatura">
      <PricingSection />
    </AppShell>
  ),
});
