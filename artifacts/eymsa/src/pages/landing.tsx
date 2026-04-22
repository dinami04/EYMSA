import { Link } from "wouter";
import { SignInButton } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Shield, Activity, FileText, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50">
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-border">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="EYMSA Logo" className="h-8 w-8" />
          <span className="font-bold text-xl text-foreground">EYMSA</span>
        </div>
        <div className="flex items-center gap-4">
          <SignInButton mode="modal">
            <Button variant="ghost" data-testid="btn-login">Iniciar Sesión</Button>
          </SignInButton>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="inline-flex items-center justify-center p-2 bg-primary/10 rounded-full mb-4">
            <Activity className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground">
            Gestión de Equipos Médicos de Alta Especialidad
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Plataforma integral para ingenieros de campo. Administre fichas técnicas, cronogramas de mantenimiento y bitácoras de servicio para equipos de diagnóstico molecular y radioterapia.
          </p>
          <div className="pt-8">
            <SignInButton mode="modal">
              <Button size="lg" className="h-12 px-8 text-base gap-2" data-testid="btn-get-started">
                Acceder al Sistema <ArrowRight className="h-5 w-5" />
              </Button>
            </SignInButton>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto mt-24">
          <div className="bg-white p-6 rounded-xl border shadow-sm text-left">
            <FileText className="h-8 w-8 text-primary mb-4" />
            <h3 className="font-semibold text-lg mb-2">Fichas Técnicas Digitales</h3>
            <p className="text-muted-foreground text-sm">
              Digitalización completa de la información técnica del equipo, especificaciones, y condiciones ambientales.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl border shadow-sm text-left">
            <Activity className="h-8 w-8 text-primary mb-4" />
            <h3 className="font-semibold text-lg mb-2">Cronograma de Mantenimiento</h3>
            <p className="text-muted-foreground text-sm">
              Seguimiento de mantenimientos programados vs ejecutados mes a mes para cada equipo.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl border shadow-sm text-left">
            <Shield className="h-8 w-8 text-primary mb-4" />
            <h3 className="font-semibold text-lg mb-2">Bitácora de Servicio</h3>
            <p className="text-muted-foreground text-sm">
              Registro histórico de intervenciones, fechas, descripciones y números de orden de servicio.
            </p>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-sm text-muted-foreground border-t bg-white">
        <p>&copy; {new Date().getFullYear()} Electrónica y Medicina S.A. Sucursal Hermosillo.</p>
      </footer>
    </div>
  );
}