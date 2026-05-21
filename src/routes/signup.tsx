import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, FormEvent, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, User, Gavel, Check, X } from "lucide-react";
import { BackgroundPaths } from "@/components/ui/background-paths";
import { motion } from "framer-motion";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/" });
  }, [user, loading, navigate]);

  const passwordStrength = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const strengthCount = Object.values(passwordStrength).filter(Boolean).length;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (strengthCount < 2) {
      toast.error("Senha fraca", { description: "Sua senha precisa ser mais forte." });
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: { name: name.trim() || null },
      },
    });
    setSubmitting(false);
    if (error) {
      toast.error("Não foi possível criar conta", { description: error.message });
      return;
    }
    toast.success("Conta criada", { description: "Você já pode começar a usar o JusRadar." });
    navigate({ to: "/" });
  }

  return (
    <div className="flex min-h-screen w-full overflow-hidden bg-background">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-1 relative items-center justify-center p-12 bg-primary overflow-hidden">
        <div className="absolute inset-0 z-10 opacity-40">
          <BackgroundPaths />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-primary to-black/20 z-0" />
        
        <div className="relative z-20 max-w-lg text-primary-foreground text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex justify-center mb-8">
              <div className="h-24 w-24 bg-primary-foreground/10 rounded-3xl flex items-center justify-center backdrop-blur-sm border border-primary-foreground/20">
                <Gavel className="h-12 w-12 text-primary-foreground" />
              </div>
            </div>
            <h2 className="text-4xl font-bold leading-tight mb-6">
              A revolução no acompanhamento processual.
            </h2>
            <p className="text-lg text-primary-foreground/80 leading-relaxed font-light">
              Junte-se a milhares de advogados que já utilizam o JusRadar para 
              otimizar sua rotina e focar no que realmente importa: a advocacia.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex flex-1 flex-col justify-center items-center px-6 py-12 lg:px-8 bg-card">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <div className="lg:hidden flex items-center gap-2 mb-8">
              <Gavel className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold tracking-tight text-foreground">JusRadar</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Crie sua conta
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Comece agora sua jornada com o JusRadar.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="pl-10 h-11 rounded-xl"
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="pl-10 h-11 rounded-xl"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 h-11 rounded-xl"
                  autoComplete="new-password"
                />
              </div>
              
              {password.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                          i <= strengthCount ? "bg-primary" : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <div className={`text-[10px] flex items-center gap-1 ${passwordStrength.length ? "text-primary" : "text-muted-foreground"}`}>
                      {passwordStrength.length ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />} 8+ caracteres
                    </div>
                    <div className={`text-[10px] flex items-center gap-1 ${passwordStrength.upper ? "text-primary" : "text-muted-foreground"}`}>
                      {passwordStrength.upper ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />} Letra maiúscula
                    </div>
                    <div className={`text-[10px] flex items-center gap-1 ${passwordStrength.number ? "text-primary" : "text-muted-foreground"}`}>
                      {passwordStrength.number ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />} Número
                    </div>
                    <div className={`text-[10px] flex items-center gap-1 ${passwordStrength.special ? "text-primary" : "text-muted-foreground"}`}>
                      {passwordStrength.special ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />} Símbolo
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl text-sm font-bold shadow-sm mt-4"
            >
              {submitting ? "Criando conta..." : "Criar conta"}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Já tem uma conta?{" "}
            <Link
              to="/login"
              className="font-bold text-primary hover:underline"
            >
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
