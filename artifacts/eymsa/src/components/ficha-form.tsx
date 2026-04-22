import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { useCreateFicha, useUpdateFicha } from "@workspace/api-client-react";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save } from "lucide-react";
import { FichaTecnica } from "@workspace/api-client-react/src/generated/api.schemas";

const fichaSchema = z.object({
  serie: z.string().optional().nullable(),
  cliente: z.string().min(1, "Requerido"),
  direccion: z.string().optional().nullable(),
  ciudad: z.string().optional().nullable(),
  estado: z.string().optional().nullable(),
  noCliente: z.string().optional().nullable(),
  noProyecto: z.string().optional().nullable(),
  noContrato: z.string().optional().nullable(),
  noOrdenServicio: z.string().optional().nullable(),
  equipo: z.string().min(1, "Requerido"),
  modelo: z.string().optional().nullable(),
  marca: z.string().optional().nullable(),
  ubicacion: z.string().optional().nullable(),
  admin: z.string().optional().nullable(),
  tipo: z.string().optional().nullable(),
  mesa: z.string().optional().nullable(),
  alimentacion: z.string().optional().nullable(),
  frecuencia: z.string().optional().nullable(),
  corrienteMax: z.string().optional().nullable(),
  potenciaEntrada: z.string().optional().nullable(),
  alturaPisoTablero: z.string().optional().nullable(),
  peso: z.string().optional().nullable(),
  capacidadCargaPaciente: z.string().optional().nullable(),
  tablero: z.string().optional().nullable(),
  columna: z.string().optional().nullable(),
  autoseguimiento: z.string().optional().nullable(),
  generador: z.string().optional().nullable(),
  potencia: z.string().optional().nullable(),
  kvp: z.string().optional().nullable(),
  alimentacionElectrica: z.string().optional().nullable(),
  otros: z.string().optional().nullable(),
  tuboPotencia: z.string().optional().nullable(),
  tensionMax: z.string().optional().nullable(),
  velocidadAnodo: z.string().optional().nullable(),
  pfFino: z.string().optional().nullable(),
  pfGrueso: z.string().optional().nullable(),
  capacidadEnfriamiento: z.string().optional().nullable(),
  serieInserto: z.string().optional().nullable(),
  serieHousing: z.string().optional().nullable(),
  rangoTemperaturaAmbiente: z.string().optional().nullable(),
  humedadRelativa: z.string().optional().nullable(),
  presionAtmosferica: z.string().optional().nullable(),
  equiposAdicionalesNombre: z.string().optional().nullable(),
  fechaTerminoInstalacion: z.string().optional().nullable(),
  finGarantiaProgramada: z.string().optional().nullable(),
  status: z.enum(["draft", "active", "archived"]).default("draft"),
});

type FormValues = z.infer<typeof fichaSchema>;

interface FichaFormProps {
  initialData?: FichaTecnica;
  isEditing?: boolean;
}

export function FichaForm({ initialData, isEditing = false }: FichaFormProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createFicha = useCreateFicha();
  const updateFicha = useUpdateFicha();
  const [activeTab, setActiveTab] = useState("cliente");

  const form = useForm<FormValues>({
    resolver: zodResolver(fichaSchema),
    defaultValues: initialData ? {
      ...initialData,
      status: initialData.status as any,
    } : {
      status: "draft",
    },
  });

  const onSubmit = (data: FormValues) => {
    if (isEditing && initialData) {
      updateFicha.mutate({ id: initialData.id, data }, {
        onSuccess: (updatedFicha) => {
          toast({ title: "Ficha actualizada", description: "Los cambios se han guardado correctamente." });
          setLocation(`/fichas/${updatedFicha.id}`);
        },
        onError: () => {
          toast({ title: "Error", description: "No se pudo actualizar la ficha.", variant: "destructive" });
        }
      });
    } else {
      createFicha.mutate({ data: data as any }, {
        onSuccess: (newFicha) => {
          toast({ title: "Ficha creada", description: "La ficha técnica se ha creado correctamente." });
          setLocation(`/fichas/${newFicha.id}`);
        },
        onError: () => {
          toast({ title: "Error", description: "No se pudo crear la ficha.", variant: "destructive" });
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setLocation("/fichas")} data-testid="btn-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {isEditing ? `Editar Ficha: ${initialData?.equipo || ""}` : "Nueva Ficha Técnica"}
            </h1>
            <p className="text-muted-foreground">Complete los datos requeridos del equipo médico.</p>
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full flex flex-wrap h-auto justify-start">
              <TabsTrigger value="cliente">Cliente</TabsTrigger>
              <TabsTrigger value="equipo">Equipo</TabsTrigger>
              <TabsTrigger value="caracteristicas">Características</TabsTrigger>
              <TabsTrigger value="condiciones">Condiciones</TabsTrigger>
              <TabsTrigger value="adicional">Adicional/Fechas</TabsTrigger>
            </TabsList>
            
            <div className="mt-6 border rounded-md p-6 bg-white shadow-sm">
              <TabsContent value="cliente" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="cliente" render={({ field }) => (
                    <FormItem><FormLabel>Cliente *</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="serie" render={({ field }) => (
                    <FormItem><FormLabel>Serie del Equipo</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="direccion" render={({ field }) => (
                    <FormItem><FormLabel>Dirección</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="ciudad" render={({ field }) => (
                    <FormItem><FormLabel>Ciudad</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="estado" render={({ field }) => (
                    <FormItem><FormLabel>Estado</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="noCliente" render={({ field }) => (
                    <FormItem><FormLabel>No. Cliente</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="noProyecto" render={({ field }) => (
                    <FormItem><FormLabel>No. Proyecto</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="noContrato" render={({ field }) => (
                    <FormItem><FormLabel>No. Contrato</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="noOrdenServicio" render={({ field }) => (
                    <FormItem><FormLabel>No. Orden de Servicio</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
              </TabsContent>

              <TabsContent value="equipo" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="equipo" render={({ field }) => (
                    <FormItem><FormLabel>Equipo *</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="modelo" render={({ field }) => (
                    <FormItem><FormLabel>Modelo</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="marca" render={({ field }) => (
                    <FormItem><FormLabel>Marca</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="ubicacion" render={({ field }) => (
                    <FormItem><FormLabel>Ubicación</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="admin" render={({ field }) => (
                    <FormItem><FormLabel>Admin</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="tipo" render={({ field }) => (
                    <FormItem><FormLabel>Tipo</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
              </TabsContent>

              <TabsContent value="caracteristicas" className="mt-0">
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-semibold mb-4 border-b pb-2">Mesa</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField control={form.control} name="mesa" render={({ field }) => (
                        <FormItem><FormLabel>Mesa</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="alimentacion" render={({ field }) => (
                        <FormItem><FormLabel>Alimentación</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="frecuencia" render={({ field }) => (
                        <FormItem><FormLabel>Frecuencia</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="corrienteMax" render={({ field }) => (
                        <FormItem><FormLabel>Corriente Máx</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="potenciaEntrada" render={({ field }) => (
                        <FormItem><FormLabel>Potencia Entrada</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="alturaPisoTablero" render={({ field }) => (
                        <FormItem><FormLabel>Altura Piso-Tablero</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="peso" render={({ field }) => (
                        <FormItem><FormLabel>Peso</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="capacidadCargaPaciente" render={({ field }) => (
                        <FormItem><FormLabel>Carga Paciente</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="tablero" render={({ field }) => (
                        <FormItem><FormLabel>Tablero</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="columna" render={({ field }) => (
                        <FormItem><FormLabel>Columna</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="autoseguimiento" render={({ field }) => (
                        <FormItem><FormLabel>Autoseguimiento</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-4 border-b pb-2">Generador</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField control={form.control} name="generador" render={({ field }) => (
                        <FormItem><FormLabel>Generador</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="potencia" render={({ field }) => (
                        <FormItem><FormLabel>Potencia</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="kvp" render={({ field }) => (
                        <FormItem><FormLabel>KVP</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="alimentacionElectrica" render={({ field }) => (
                        <FormItem><FormLabel>Alimentación Eléctrica</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="otros" render={({ field }) => (
                        <FormItem><FormLabel>Otros</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-4 border-b pb-2">Tubo de Rayos X</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField control={form.control} name="tuboPotencia" render={({ field }) => (
                        <FormItem><FormLabel>Potencia Tubo</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="tensionMax" render={({ field }) => (
                        <FormItem><FormLabel>Tensión Máxima</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="velocidadAnodo" render={({ field }) => (
                        <FormItem><FormLabel>Velocidad de Ánodo</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="pfFino" render={({ field }) => (
                        <FormItem><FormLabel>PF Fino</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="pfGrueso" render={({ field }) => (
                        <FormItem><FormLabel>PF Grueso</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="capacidadEnfriamiento" render={({ field }) => (
                        <FormItem><FormLabel>Cap. Enfriamiento</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="serieInserto" render={({ field }) => (
                        <FormItem><FormLabel>Serie Inserto</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="serieHousing" render={({ field }) => (
                        <FormItem><FormLabel>Serie Housing</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                      )} />
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="condiciones" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="rangoTemperaturaAmbiente" render={({ field }) => (
                    <FormItem><FormLabel>Rango Temperatura</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="humedadRelativa" render={({ field }) => (
                    <FormItem><FormLabel>Humedad Relativa</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="presionAtmosferica" render={({ field }) => (
                    <FormItem><FormLabel>Presión Atmosférica</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                  )} />
                </div>
              </TabsContent>

              <TabsContent value="adicional" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="equiposAdicionalesNombre" render={({ field }) => (
                    <FormItem><FormLabel>Equipos Adicionales</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="fechaTerminoInstalacion" render={({ field }) => (
                    <FormItem><FormLabel>Fecha Término Instalación</FormLabel><FormControl><Input type="date" {...field} value={field.value || ""} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="finGarantiaProgramada" render={({ field }) => (
                    <FormItem><FormLabel>Fin Garantía Programada</FormLabel><FormControl><Input type="date" {...field} value={field.value || ""} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado de Ficha</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Seleccione estado" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="draft">Borrador</SelectItem>
                          <SelectItem value="active">Activo</SelectItem>
                          <SelectItem value="archived">Archivado</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <div className="flex justify-end gap-4 mt-8">
            <Button type="button" variant="outline" onClick={() => setLocation("/fichas")}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createFicha.isPending || updateFicha.isPending} className="gap-2" data-testid="btn-save-ficha">
              <Save className="h-4 w-4" />
              {isEditing ? "Guardar Cambios" : "Crear Ficha"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}