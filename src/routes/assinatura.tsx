import { createFileRoute } from "@tanstack/react-router";
import { PricingSection } from "@/components/PricingSection";
import { BackgroundPaths } from "@/components/ui/background-paths";

export const Route = createFileRoute("/assinatura")({
  component: AssinaturaPage,
});

function AssinaturaPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <BackgroundPaths />
      </div>
      <div className="relative z-10">
        <header className="w-full border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-6xl mx-auto flex items-center justify-between px-4 md:px-6 py-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
                J
              </div>
              <span className="text-xl font-bold text-foreground">JusRadar</span>
            </div>
          </div>
        </header>

        <main className="py-12">
          <PricingSection />
        </main>

        <footer className="border-t border-border bg-card mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">JusRadar</span>
            </div>
            <p className="text-xs text-muted-foreground">© 2026 JusRadar. Todos os direitos reservados.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
