import { useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Shield, Zap, Gavel, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: "easeOut" as const },
  }),
};

const plans = [
  {
    name: "Gratuito",
    price: "R$ 0",
    period: "/mês",
    description: "Ideal para testar a plataforma",
    features: [
      "Até 3 processos ativos",
      "Atualizações semanais",
      "Notificações por e-mail",
      "Histórico de movimentações",
    ],
    cta: "Começar grátis",
    variant: "outline" as const,
  },
  {
    name: "Profissional",
    price: "R$ 49",
    period: "/mês",
    description: "Para advogados autônomos",
    icon: Zap,
    iconColor: "text-primary",
    features: [
      "Até 50 processos ativos",
      "Atualizações diárias",
      "Notificações em tempo real",
      "Exportação de relatórios",
      "Suporte prioritário",
    ],
    cta: "Assinar Profissional",
    variant: "outline" as const,
    popular: true,
  },
  {
    name: "Enterprise",
    price: "R$ 149",
    period: "/mês",
    description: "Para escritórios de advocacia",
    icon: Gavel,
    iconColor: "text-primary",
    features: [
      "Processos ilimitados",
      "Múltiplos usuários",
      "API de integração",
      "Dashboard personalizado",
      "Gerente de conta dedicado",
    ],
    cta: "Falar com vendas",
    variant: "default" as const,
  },
];

export function PricingSection() {
  const navigate = useNavigate();

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        custom={0}
        className="text-center mb-14"
      >
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4">
          Escolha o plano ideal para sua produtividade
        </h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Mantenha-se atualizado sobre todos os seus processos com inteligência e agilidade.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            custom={i}
            whileHover={{ y: -6 }}
            transition={{ type: "spring", stiffness: 300 }}
            className={`relative bg-card border rounded-2xl p-5 sm:p-6 flex flex-col gap-4 ${
              plan.popular ? "border-primary shadow-lg shadow-primary/10" : "border-border"
            }`}
          >
            {plan.popular && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground hover:bg-primary/90">
                Mais Popular
              </Badge>
            )}

            <div className="flex items-center gap-2">
              {plan.icon && <plan.icon className={`h-5 w-5 ${plan.iconColor}`} />}
              <h3 className="font-bold text-lg text-foreground">{plan.name}</h3>
            </div>

            <p className="text-sm text-muted-foreground">{plan.description}</p>

            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-foreground">{plan.price}</span>
              <span className="text-sm text-muted-foreground">{plan.period}</span>
            </div>

            <ul className="flex flex-col gap-2 flex-1">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle2 className={`h-4 w-4 shrink-0 ${plan.popular ? "text-primary" : "text-muted-foreground"}`} />
                  {f}
                </li>
              ))}
            </ul>

            <Button
              className="w-full mt-auto rounded-xl gap-2 h-11"
              variant={plan.variant}
              onClick={() => navigate({ to: "/signup" })}
            >
              {plan.cta}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
