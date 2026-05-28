import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "JusRadar — Inteligência jurídica em tempo real" },
      {
        name: "description",
        content:
          "JusRadar varre tribunais do Brasil em tempo real e detecta novas ações e movimentações críticas para o seu escritório.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && typeof event.data === 'string') {
        if (event.data.startsWith('nav:')) {
          const path = event.data.replace('nav:', '');
          window.location.href = path;
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <iframe
      src="/landing.html"
      title="JusRadar"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        border: "0",
       }}
    />
  );
}
