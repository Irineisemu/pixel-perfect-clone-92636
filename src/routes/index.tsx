import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LandingHero } from "@/components/landing/LandingHero";
import { PricingSection } from "@/components/PricingSection";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { motion, AnimatePresence } from "framer-motion";
import { Radar, ChevronRight, Menu, X } from "lucide-react";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#030711] text-white selection:bg-blue-500/30">
      {/* Navigation */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
          scrolled 
            ? "bg-[#030711]/80 backdrop-blur-md border-white/10 py-3" 
            : "bg-transparent border-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="size-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)] group-hover:scale-110 transition-transform">
              <Radar className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-display font-bold tracking-tight">JusRadar</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Funcionalidades</a>
            <a href="#pricing" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Preços</a>
            <a href="#about" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Sobre</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <Button asChild variant="ghost" className="text-sm font-bold text-white hover:bg-white/10 rounded-xl">
                <Link to="/dashboard">Painel de Controle</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" className="text-sm font-bold text-white hover:bg-white/10 rounded-xl">
                  <Link to="/login">Entrar</Link>
                </Button>
                <Button asChild className="h-10 px-6 text-sm font-bold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                  <Link to="/signup">Criar Conta</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden size-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#030711] border-b border-white/10 overflow-hidden"
            >
              <div className="px-6 py-8 flex flex-col gap-6">
                <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-zinc-400">Funcionalidades</a>
                <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-zinc-400">Preços</a>
                <a href="#about" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-zinc-400">Sobre</a>
                <hr className="border-white/5" />
                <div className="flex flex-col gap-4">
                  <Link to="/login" className="text-lg font-medium text-white">Entrar</Link>
                  <Button asChild className="h-12 w-full text-base font-bold bg-blue-600 rounded-xl">
                    <Link to="/signup">Criar Conta</Link>
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main>
        <LandingHero />
        
        {/* Additional sections can go here */}
        <section id="features" className="py-32 px-6 bg-[#030711] relative z-30">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               {[
                 {
                   title: "Monitoramento 24/7",
                   desc: "Nossos robôs nunca param. Varredura constante em todos os tribunais estaduais e federais.",
                   icon: <Radar className="w-8 h-8 text-blue-500" />
                 },
                 {
                   title: "Inteligência Geográfica",
                   desc: "Saiba exatamente onde suas ações estão concentradas com nosso mapa de calor exclusivo.",
                   icon: <ChevronRight className="w-8 h-8 text-sky-500" />
                 },
                 {
                   title: "Integração via API",
                   desc: "Conecte os dados do JusRadar diretamente no seu software de gestão (CPJ, Projuris, etc).",
                   icon: <ChevronRight className="w-8 h-8 text-indigo-500" />
                 }
               ].map((f, i) => (
                 <motion.div 
                   key={i}
                   initial={{ opacity: 0, y: 20 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   transition={{ delay: i * 0.1 }}
                   className="p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-blue-500/30 transition-all hover:bg-white/[0.04] group"
                 >
                   <div className="mb-6 group-hover:scale-110 transition-transform inline-block">
                     {f.icon}
                   </div>
                   <h3 className="text-2xl font-bold mb-4">{f.title}</h3>
                   <p className="text-zinc-400 leading-relaxed">{f.desc}</p>
                 </motion.div>
               ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="relative z-30 bg-white text-zinc-950 scroll-mt-24">
          <PricingSection />
        </section>

        <section id="about" className="py-28 px-6 bg-[#030711] relative z-30 scroll-mt-24 border-t border-white/5">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] gap-12 items-start">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-blue-400 mb-4">Sobre o JusRadar</div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
                Uma central de inteligência para monitorar oportunidades jurídicas.
              </h2>
            </div>
            <div className="space-y-5 text-lg leading-relaxed text-zinc-400">
              <p>
                O JusRadar combina monitoramento processual, descoberta por fontes e alertas de movimentações para que escritórios acompanhem o mercado sem depender de buscas manuais.
              </p>
              <p>
                A landing agora vem antes do login: visitantes navegam pelas seções públicas e só entram na autenticação quando clicam para acessar ou criar conta.
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 px-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-blue-600/10 blur-[150px] -z-10" />
          <div className="max-w-4xl mx-auto text-center">
             <h2 className="text-4xl md:text-6xl font-bold mb-8">Pronto para dar um salto na sua <span className="text-blue-500">estratégia jurídica?</span></h2>
             <p className="text-xl text-zinc-400 mb-12">Junte-se a mais de 500 advogados que já estão usando o JusRadar para antecipar o mercado.</p>
             <Button asChild size="lg" className="h-16 px-10 text-lg font-bold rounded-2xl bg-white text-black hover:bg-zinc-200 shadow-2xl">
                <Link to="/signup">Começar meu teste grátis</Link>
             </Button>
          </div>
        </section>
      </main>

      <footer className="py-12 px-6 border-t border-white/5 bg-[#030711]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-zinc-500 text-sm">
          <div className="flex items-center gap-2 text-white opacity-80">
            <Radar className="w-5 h-5" />
            <span className="font-bold">JusRadar</span>
            <span>© 2026</span>
          </div>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white transition-colors">Privacidade</a>
            <a href="#" className="hover:text-white transition-colors">Termos</a>
            <a href="#" className="hover:text-white transition-colors">Contato</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
