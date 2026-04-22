import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { 
  useGetFicha, 
  useGetFichaMantenimientos, 
  useUpsertMantenimiento,
  getGetFichaMantenimientosQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, CalendarDays, Save, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetFichaQueryKey } from "@workspace/api-client-react";

const MONTHS = [
  { id: "01", name: "Enero" },
  { id: "02", name: "Febrero" },
  { id: "03", name: "Marzo" },
  { id: "04", name: "Abril" },
  { id: "05", name: "Mayo" },
  { id: "06", name: "Junio" },
  { id: "07", name: "Julio" },
  { id: "08", name: "Agosto" },
  { id: "09", name: "Septiembre" },
  { id: "10", name: "Octubre" },
  { id: "11", name: "Noviembre" },
  { id: "12", name: "Diciembre" },
];

export default function FichaMantenimientoPage() {
  const { id } = useParams<{ id: string }>();
  const fichaId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [savingMonths, setSavingMonths] = useState<Record<string, boolean>>({});

  const { data: ficha, isLoading: fichaLoading } = useGetFicha(fichaId, {
    query: { enabled: !!fichaId, queryKey: getGetFichaQueryKey(fichaId) }
  });

  const { data: mantenimientos, isLoading: mantsLoading } = useGetFichaMantenimientos(fichaId, {
    query: { enabled: !!fichaId, queryKey: getGetFichaMantenimientosQueryKey(fichaId) }
  });

  const upsertMantenimiento = useUpsertMantenimiento();

  const handleSave = (mes: string, programada: string, cumple: string) => {
    setSavingMonths(prev => ({ ...prev, [mes]: true }));
    const mesAnio = `${mes}-${year}`;
    
    upsertMantenimiento.mutate({ 
      id: fichaId, 
      data: { 
        mesAnio, 
        mes, 
        anio: year,
        programada: programada || null,
        cumple: cumple || null
      } 
    }, {
      onSuccess: () => {
        toast({ title: "Guardado", description: `Mantenimiento de ${MONTHS.find(m => m.id === mes)?.name} actualizado.` });
        queryClient.invalidateQueries({ queryKey: getGetFichaMantenimientosQueryKey(fichaId) });
      },
      onError: () => {
        toast({ title: "Error", description: "No se pudo guardar el mantenimiento.", variant: "destructive" });
      },
      onSettled: () => {
        setSavingMonths(prev => ({ ...prev, [mes]: false }));
      }
    });
  };

  if (fichaLoading || mantsLoading) {
    return <div className="p-8 text-center text-muted-foreground">Cargando cronograma...</div>;
  }

  if (!ficha) {
    return <div className="p-8 text-center text-destructive">Ficha no encontrada</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setLocation(`/fichas/${fichaId}`)} data-testid="btn-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Cronograma de Mantenimientos</h1>
            </div>
            <p className="text-muted-foreground">{ficha.equipo} • {ficha.cliente}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 bg-white border rounded-md px-3 py-1">
          <Button variant="ghost" size="sm" onClick={() => setYear(y => y - 1)}>-</Button>
          <span className="font-bold w-16 text-center">{year}</span>
          <Button variant="ghost" size="sm" onClick={() => setYear(y => y + 1)}>+</Button>
        </div>
      </div>

      <Card>
        <CardHeader className="bg-slate-50 border-b">
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" />
            Programación Anual {year}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="border-b border-r p-3 text-left font-semibold w-1/4">Mes</th>
                <th className="border-b border-r p-3 text-left font-semibold w-1/3">Programada</th>
                <th className="border-b border-r p-3 text-left font-semibold w-1/3">Cumple</th>
                <th className="border-b p-3 text-center font-semibold w-24">Acción</th>
              </tr>
            </thead>
            <tbody>
              {MONTHS.map((month) => {
                const mesAnio = `${month.id}-${year}`;
                const mant = mantenimientos?.find(m => m.mesAnio === mesAnio);
                return <MantenimientoRow 
                  key={month.id} 
                  month={month} 
                  data={mant} 
                  onSave={handleSave} 
                  isSaving={savingMonths[month.id] || false}
                />;
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

function MantenimientoRow({ 
  month, 
  data, 
  onSave, 
  isSaving 
}: { 
  month: { id: string, name: string }; 
  data?: any; 
  onSave: (mes: string, prog: string, cumple: string) => void;
  isSaving: boolean;
}) {
  const [programada, setProgramada] = useState(data?.programada || "");
  const [cumple, setCumple] = useState(data?.cumple || "");

  // Update local state if data changes from server
  useState(() => {
    setProgramada(data?.programada || "");
    setCumple(data?.cumple || "");
  });

  const hasChanges = programada !== (data?.programada || "") || cumple !== (data?.cumple || "");

  return (
    <tr className="border-b hover:bg-slate-50/50">
      <td className="border-r p-3 font-medium text-slate-700">{month.name}</td>
      <td className="border-r p-2">
        <Input 
          value={programada} 
          onChange={(e) => setProgramada(e.target.value)} 
          placeholder="Ej. Semana 2" 
          className="border-transparent hover:border-input focus:border-input bg-transparent"
        />
      </td>
      <td className="border-r p-2">
        <Input 
          value={cumple} 
          onChange={(e) => setCumple(e.target.value)} 
          placeholder="Ej. OK / Fecha" 
          className="border-transparent hover:border-input focus:border-input bg-transparent"
        />
      </td>
      <td className="p-2 text-center">
        <Button 
          variant={hasChanges ? "default" : "ghost"} 
          size="icon" 
          onClick={() => onSave(month.id, programada, cumple)}
          disabled={isSaving || !hasChanges}
          title="Guardar cambios"
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        </Button>
      </td>
    </tr>
  );
}