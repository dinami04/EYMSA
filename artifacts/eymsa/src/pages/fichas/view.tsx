import { useState, useRef } from "react";
import { useGetFicha, useDeleteFicha, useAddFichaPhoto, useDeleteFichaPhoto } from "@workspace/api-client-react";
import { useLocation, useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Edit, Trash2, CalendarDays, ClipboardList, Activity, Image as ImageIcon, Upload, X } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { getGetFichaQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function FichaViewPage() {
  const { id } = useParams<{ id: string }>();
  const fichaId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: ficha, isLoading } = useGetFicha(fichaId, {
    query: { enabled: !!fichaId, queryKey: getGetFichaQueryKey(fichaId) }
  });

  const deleteFicha = useDeleteFicha();
  const addPhoto = useAddFichaPhoto();
  const deletePhoto = useDeleteFichaPhoto();

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Cargando ficha técnica...</div>;
  }

  if (!ficha) {
    return <div className="p-8 text-center text-destructive">Ficha no encontrada</div>;
  }

  const handleDelete = () => {
    deleteFicha.mutate({ id: fichaId }, {
      onSuccess: () => {
        toast({ title: "Ficha eliminada", description: "La ficha ha sido eliminada exitosamente." });
        setLocation("/fichas");
      },
      onError: () => {
        toast({ title: "Error", description: "No se pudo eliminar la ficha.", variant: "destructive" });
      }
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        const dataUrl = e.target?.result as string;
        if (dataUrl) {
          addPhoto.mutate({
            id: fichaId,
            data: {
              url: `photo-${Date.now()}-${i}`,
              filename: file.name,
              dataUrl: dataUrl
            }
          }, {
            onSuccess: () => {
              toast({ title: "Foto subida", description: `Se subió la foto ${file.name} correctamente.` });
              queryClient.invalidateQueries({ queryKey: getGetFichaQueryKey(fichaId) });
            },
            onError: () => {
              toast({ title: "Error", description: `No se pudo subir la foto ${file.name}.`, variant: "destructive" });
            }
          });
        }
      };
      
      reader.readAsDataURL(file);
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDeletePhoto = (photoId: number) => {
    deletePhoto.mutate({ id: fichaId, photoId }, {
      onSuccess: () => {
        toast({ title: "Foto eliminada" });
        queryClient.invalidateQueries({ queryKey: getGetFichaQueryKey(fichaId) });
      },
      onError: () => {
        toast({ title: "Error", description: "No se pudo eliminar la foto.", variant: "destructive" });
      }
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="default" className="bg-green-600">Activo</Badge>;
      case "draft":
        return <Badge variant="secondary">Borrador</Badge>;
      case "archived":
        return <Badge variant="destructive" className="bg-amber-600">Archivado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const DataRow = ({ label, value }: { label: string, value?: string | null }) => (
    <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-border/50 last:border-0">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className="text-sm text-foreground font-medium text-right">{value || "-"}</span>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setLocation("/fichas")} data-testid="btn-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">{ficha.equipo || "Sin nombre"}</h1>
              {getStatusBadge(ficha.status)}
            </div>
            <p className="text-muted-foreground">{ficha.cliente} • {ficha.modelo}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setLocation(`/fichas/${fichaId}/mantenimiento`)} className="gap-2">
            <CalendarDays className="h-4 w-4" />
            Mantenimiento
          </Button>
          <Button variant="outline" onClick={() => setLocation(`/fichas/${fichaId}/bitacora`)} className="gap-2">
            <ClipboardList className="h-4 w-4" />
            Bitácora
          </Button>
          <Button variant="outline" onClick={() => setLocation(`/fichas/${fichaId}/edit`)} className="gap-2 text-primary border-primary hover:bg-primary/5">
            <Edit className="h-4 w-4" />
            Editar
          </Button>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="gap-2">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar ficha técnica?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción no se puede deshacer. Se eliminarán todos los datos, fotos, mantenimientos y bitácoras asociadas a este equipo.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <Tabs defaultValue="info" className="w-full">
        <TabsList className="w-full flex h-auto justify-start border-b rounded-none bg-transparent p-0 mb-6 flex-wrap">
          <TabsTrigger value="info" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Información General</TabsTrigger>
          <TabsTrigger value="tecnica" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Características Técnicas</TabsTrigger>
          <TabsTrigger value="ambiente" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Ambiente & Fechas</TabsTrigger>
          <TabsTrigger value="fotos" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Fotos</TabsTrigger>
        </TabsList>
        
        <TabsContent value="info" className="mt-0 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="bg-slate-50 border-b py-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  Información del Cliente
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 space-y-1">
                  <DataRow label="Cliente" value={ficha.cliente} />
                  <DataRow label="Serie" value={ficha.serie} />
                  <DataRow label="Dirección" value={ficha.direccion} />
                  <DataRow label="Ciudad" value={ficha.ciudad} />
                  <DataRow label="Estado" value={ficha.estado} />
                  <DataRow label="No. Cliente" value={ficha.noCliente} />
                  <DataRow label="No. Proyecto" value={ficha.noProyecto} />
                  <DataRow label="No. Contrato" value={ficha.noContrato} />
                  <DataRow label="No. Orden de Servicio" value={ficha.noOrdenServicio} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="bg-slate-50 border-b py-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  Información del Equipo
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 space-y-1">
                  <DataRow label="Equipo" value={ficha.equipo} />
                  <DataRow label="Modelo" value={ficha.modelo} />
                  <DataRow label="Marca" value={ficha.marca} />
                  <DataRow label="Ubicación" value={ficha.ubicacion} />
                  <DataRow label="Admin" value={ficha.admin} />
                  <DataRow label="Tipo" value={ficha.tipo} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="tecnica" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="bg-slate-50 border-b py-3">
                <CardTitle className="text-base">Mesa</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-1">
                <DataRow label="Mesa" value={ficha.mesa} />
                <DataRow label="Alimentación" value={ficha.alimentacion} />
                <DataRow label="Frecuencia" value={ficha.frecuencia} />
                <DataRow label="Corriente Máxima" value={ficha.corrienteMax} />
                <DataRow label="Potencia Entrada" value={ficha.potenciaEntrada} />
                <DataRow label="Altura Piso-Tablero" value={ficha.alturaPisoTablero} />
                <DataRow label="Peso" value={ficha.peso} />
                <DataRow label="Carga Paciente" value={ficha.capacidadCargaPaciente} />
                <DataRow label="Tablero" value={ficha.tablero} />
                <DataRow label="Columna" value={ficha.columna} />
                <DataRow label="Autoseguimiento" value={ficha.autoseguimiento} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="bg-slate-50 border-b py-3">
                <CardTitle className="text-base">Generador</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-1">
                <DataRow label="Generador" value={ficha.generador} />
                <DataRow label="Potencia" value={ficha.potencia} />
                <DataRow label="KVP" value={ficha.kvp} />
                <DataRow label="Alimentación Eléctrica" value={ficha.alimentacionElectrica} />
                <DataRow label="Otros" value={ficha.otros} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="bg-slate-50 border-b py-3">
                <CardTitle className="text-base">Tubo de Rayos X</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-1">
                <DataRow label="Potencia" value={ficha.tuboPotencia} />
                <DataRow label="Tensión Máxima" value={ficha.tensionMax} />
                <DataRow label="Velocidad Ánodo" value={ficha.velocidadAnodo} />
                <DataRow label="PF Fino" value={ficha.pfFino} />
                <DataRow label="PF Grueso" value={ficha.pfGrueso} />
                <DataRow label="Cap. Enfriamiento" value={ficha.capacidadEnfriamiento} />
                <DataRow label="Serie Inserto" value={ficha.serieInserto} />
                <DataRow label="Serie Housing" value={ficha.serieHousing} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ambiente" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="bg-slate-50 border-b py-3">
                <CardTitle className="text-base">Condiciones Ambientales</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-1">
                <DataRow label="Rango Temp. Ambiente" value={ficha.rangoTemperaturaAmbiente} />
                <DataRow label="Humedad Relativa" value={ficha.humedadRelativa} />
                <DataRow label="Presión Atmosférica" value={ficha.presionAtmosferica} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="bg-slate-50 border-b py-3">
                <CardTitle className="text-base">Fechas y Adicionales</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-1">
                <DataRow label="Equipos Adicionales" value={ficha.equiposAdicionalesNombre} />
                <DataRow label="Fin Instalación" value={ficha.fechaTerminoInstalacion ? format(new Date(ficha.fechaTerminoInstalacion), "dd MMM yyyy") : null} />
                <DataRow label="Fin Garantía" value={ficha.finGarantiaProgramada ? format(new Date(ficha.finGarantiaProgramada), "dd MMM yyyy") : null} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="fotos" className="mt-0">
          <Card>
            <CardHeader className="bg-slate-50 border-b py-4 flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-primary" />
                Galería de Fotos
              </CardTitle>
              <div>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden" 
                  accept="image/*" 
                  multiple 
                  onChange={handleFileUpload}
                />
                <Button 
                  onClick={() => fileInputRef.current?.click()} 
                  disabled={addPhoto.isPending}
                  size="sm"
                  className="gap-2"
                >
                  <Upload className="h-4 w-4" />
                  {addPhoto.isPending ? "Subiendo..." : "Subir Foto"}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {(!ficha.photos || ficha.photos.length === 0) ? (
                <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                  <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p className="text-lg font-medium">No hay fotos</p>
                  <p className="text-sm mb-4">Sube fotos del equipo, instalación o números de serie.</p>
                  <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                    Seleccionar imágenes
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {ficha.photos.map((photo) => (
                    <div key={photo.id} className="relative group rounded-lg overflow-hidden border aspect-square">
                      <img 
                        src={photo.url} 
                        alt={photo.filename} 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-start justify-end p-2">
                        <Button 
                          variant="destructive" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => handleDeletePhoto(photo.id)}
                          disabled={deletePhoto.isPending}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="absolute bottom-0 inset-x-0 bg-black/60 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="text-white text-xs truncate" title={photo.filename}>
                          {photo.filename}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}