import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { 
  useGetFicha, 
  useGetFichaBitacora, 
  useCreateBitacoraEntry,
  useDeleteBitacoraEntry,
  getGetFichaBitacoraQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ClipboardList, Trash2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetFichaQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function FichaBitacoraPage() {
  const { id } = useParams<{ id: string }>();
  const fichaId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [open, setOpen] = useState(false);
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [descripcion, setDescripcion] = useState("");
  const [ordenServicio, setOrdenServicio] = useState("");

  const { data: ficha, isLoading: fichaLoading } = useGetFicha(fichaId, {
    query: { enabled: !!fichaId, queryKey: getGetFichaQueryKey(fichaId) }
  });

  const { data: bitacora, isLoading: bitacoraLoading } = useGetFichaBitacora(fichaId, {
    query: { enabled: !!fichaId, queryKey: getGetFichaBitacoraQueryKey(fichaId) }
  });

  const createEntry = useCreateBitacoraEntry();
  const deleteEntry = useDeleteBitacoraEntry();

  const handleAddEntry = () => {
    if (!fecha || !descripcion) {
      toast({ title: "Faltan datos", description: "Fecha y descripción son obligatorios.", variant: "destructive" });
      return;
    }

    createEntry.mutate({ 
      id: fichaId, 
      data: { fecha, descripcion, ordenServicio: ordenServicio || null } 
    }, {
      onSuccess: () => {
        toast({ title: "Registro añadido", description: "El registro ha sido agregado a la bitácora." });
        queryClient.invalidateQueries({ queryKey: getGetFichaBitacoraQueryKey(fichaId) });
        setOpen(false);
        setDescripcion("");
        setOrdenServicio("");
      },
      onError: () => {
        toast({ title: "Error", description: "No se pudo agregar el registro.", variant: "destructive" });
      }
    });
  };

  const handleDelete = (entryId: number) => {
    if (!confirm("¿Está seguro de eliminar este registro?")) return;

    deleteEntry.mutate({ id: fichaId, entryId }, {
      onSuccess: () => {
        toast({ title: "Registro eliminado" });
        queryClient.invalidateQueries({ queryKey: getGetFichaBitacoraQueryKey(fichaId) });
      },
      onError: () => {
        toast({ title: "Error", description: "No se pudo eliminar.", variant: "destructive" });
      }
    });
  };

  if (fichaLoading || bitacoraLoading) {
    return <div className="p-8 text-center text-muted-foreground">Cargando bitácora...</div>;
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
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Bitácora de Servicio</h1>
            </div>
            <p className="text-muted-foreground">{ficha.equipo} • {ficha.cliente}</p>
          </div>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Nuevo Registro
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Añadir a Bitácora</DialogTitle>
              <DialogDescription>
                Registre un nuevo servicio, mantenimiento correctivo o evento importante para este equipo.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Fecha</label>
                <Input type="date" value={fecha} onChange={e => setFecha(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Orden de Servicio (Opcional)</label>
                <Input placeholder="Ej. OS-2023-001" value={ordenServicio} onChange={e => setOrdenServicio(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Descripción del Servicio</label>
                <Textarea 
                  placeholder="Detalle el trabajo realizado, refacciones cambiadas, o fallas encontradas..." 
                  className="min-h-[100px]"
                  value={descripcion} 
                  onChange={e => setDescripcion(e.target.value)} 
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={handleAddEntry} disabled={createEntry.isPending || !fecha || !descripcion}>
                Guardar Registro
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="bg-slate-50 border-b">
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            Historial de Intervenciones
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {bitacora && bitacora.length > 0 ? (
            <div className="divide-y">
              {bitacora.map((entry) => (
                <div key={entry.id} className="p-4 sm:p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col sm:flex-row gap-4 justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-semibold text-foreground">
                          {format(new Date(entry.fecha), "dd MMMM yyyy")}
                        </span>
                        {entry.ordenServicio && (
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-medium rounded-md border">
                            OS: {entry.ordenServicio}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">{entry.descripcion}</p>
                    </div>
                    <div className="flex items-start">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(entry.id)}
                        disabled={deleteEntry.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">Bitácora vacía</p>
              <p className="text-sm">No hay registros de servicio para este equipo.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}