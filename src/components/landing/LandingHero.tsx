import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { RadarBackground } from "@/components/RadarBackground";
import { ArrowRight, Shield, Zap, Search } from "lucide-react";

export const LandingHero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Transform scroll progress to animations
  const scale = useTransform(smoothProgress, [0, 0.5], [1.5, 0.8]);
  const opacity = useTransform(smoothProgress, [0, 0.2, 0.8, 1], [1, 1, 0, 0]);
  const y = useTransform(smoothProgress, [0, 0.5], [0, -100]);
  const radarOpacity = useTransform(smoothProgress, [0, 0.5], [0.3, 0.05]);
  const textScale = useTransform(smoothProgress, [0, 0.3], [1, 1.2]);
  const blur = useTransform(smoothProgress, [0, 0.4], [0, 10]);

  return (
    <div ref={containerRef} className="relative h-[200vh] w-full bg-[#030711] overflow-clip">
      {/* Sticky container for the hero content */}
      <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center overflow-hidden">
        
        {/* Animated Radar Background */}
        <motion.div 
          style={{ 
            scale, 
            opacity: radarOpacity,
            filter: `blur(${blur}px)`
          }}
          className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none"
        >
          <div className="relative w-full h-full flex items-center justify-center">
             {/* Large radar circles */}
             {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="absolute border border-blue-500/20 rounded-full"
                style={{
                  width: `${i * 30}%`,
                  aspectRatio: "1/1",
                }}
              />
            ))}
            {/* Rotating beam */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute w-[150%] h-[150%] rounded-full bg-[conic-gradient(from_0deg,rgba(59,130,246,0.15)_0deg,rgba(59,130,246,0)_90deg)]"
            />
          </div>
        </motion.div>

        {/* Content Layer */}
        <motion.div 
          style={{ y, opacity, scale: textScale }}
          className="relative z-10 flex flex-col items-center text-center px-4 max-w-5xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-widest uppercase"
          >
            <Zap className="w-3 h-3 fill-current" />
            Nova Geração de Monitoramento Jurídico
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="text-5xl md:text-8xl font-display font-bold text-white tracking-tight leading-[0.9] mb-8"
          >
            Detecte oportunidades <br /> 
            <span className="text-blue-500">antes de todo mundo.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl text-zinc-400 max-w-2xl mb-12 leading-relaxed"
          >
            O JusRadar varre todos os tribunais do Brasil em tempo real para encontrar 
            novas ações e movimentações críticas para o seu escritório.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Button asChild size="lg" className="h-14 px-8 text-base font-bold rounded-2xl bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all hover:scale-105 active:scale-95">
              <Link to="/signup">
                Começar agora grátis
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-14 px-8 text-base font-bold rounded-2xl border-white/10 bg-white/5 text-white hover:bg-white/10 backdrop-blur-sm transition-all hover:scale-105 active:scale-95">
              <Link to="/login">Ver demonstração</Link>
            </Button>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          style={{ opacity }}
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Scroll para explorar</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-blue-500 to-transparent" />
        </motion.div>
      </div>

      {/* Floating features revealed on scroll */}
      <FeatureReveal progress={smoothProgress} />
    </div>
  );
};

const FeatureReveal = ({ progress }: { progress: any }) => {
  const f1Opacity = useTransform(progress, [0.4, 0.5, 0.6, 0.7], [0, 1, 1, 0]);
  const f1Y = useTransform(progress, [0.4, 0.6], [100, -100]);
  
  const f2Opacity = useTransform(progress, [0.6, 0.7, 0.8, 0.9], [0, 1, 1, 0]);
  const f2Y = useTransform(progress, [0.6, 0.8], [100, -100]);

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      <motion.div 
        style={{ opacity: f1Opacity, y: f1Y }}
        className="sticky top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl px-6 flex flex-col md:flex-row items-center gap-12"
      >
        <div className="flex-1 text-left">
          <div className="size-12 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center mb-6">
            <Search className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">Varredura Multidimensional</h2>
          <p className="text-xl text-zinc-400">
            Nossa IA monitora nomes, CPFs e números da OAB simultaneamente em todos os sistemas do país (PJE, e-SAJ, Projudi).
          </p>
        </div>
        <div className="flex-1 aspect-square relative flex items-center justify-center">
            {/* Abstract graphic */}
            <div className="absolute inset-0 bg-blue-500/10 blur-[100px] rounded-full" />
            <div className="relative size-64 border-2 border-blue-500/20 rounded-full animate-pulse flex items-center justify-center">
               <div className="size-48 border border-blue-500/40 rounded-full flex items-center justify-center">
                  <div className="size-32 border border-blue-500/60 rounded-full bg-blue-500/10" />
               </div>
            </div>
        </div>
      </motion.div>

      <motion.div 
        style={{ opacity: f2Opacity, y: f2Y }}
        className="sticky top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl px-6 flex flex-col md:flex-row-reverse items-center gap-12"
      >
        <div className="flex-1 text-left">
          <div className="size-12 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center mb-6">
            <Shield className="w-6 h-6 text-purple-400" />
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">Alertas em Tempo Real</h2>
          <p className="text-xl text-zinc-400">
            Receba notificações imediatas via WhatsApp ou E-mail assim que uma nova ação for distribuída contra seu cliente.
          </p>
        </div>
        <div className="flex-1 aspect-square relative flex items-center justify-center">
             <div className="absolute inset-0 bg-purple-500/10 blur-[100px] rounded-full" />
             <div className="relative size-64 border-2 border-purple-500/20 rounded-full animate-spin [animation-duration:20s] flex items-center justify-center">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 size-4 bg-purple-500 rounded-full shadow-[0_0_15px_rgba(168,85,247,0.6)]" />
             </div>
        </div>
      </motion.div>
    </div>
  );
};
