import { useState } from "react";
import { useGetFichas } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link, useLocation } from "wouter";
import { Search, Plus, FileText, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { useDebounce } from "@/hooks/use-debounce";

export default function FichasListPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");
  const debouncedSearch = useDebounce(search, 500);
  const [, setLocation] = useLocation();

  const queryParams: any = {};
  if (debouncedSearch) queryParams.search = debouncedSearch;
  if (status && status !== "all") queryParams.status = status;

  const { data: fichas, isLoading } = useGetFichas(queryParams);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Fichas Técnicas</h1>
          <p className="text-muted-foreground">Administre el inventario y especificaciones de equipos médicos.</p>
        </div>
        <Link href="/fichas/new">
          <Button className="gap-2" data-testid="btn-new-ficha">
            <Plus className="h-4 w-4" />
            Nueva Ficha
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <CardTitle>Inventario de Equipos</CardTitle>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Buscar por cliente, equipo, serie..."
                  className="pl-8"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  data-testid="input-search-fichas"
                />
              </div>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-full sm:w-40" data-testid="select-status-filter">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  <SelectItem value="active">Activo</SelectItem>
                  <SelectItem value="draft">Borrador</SelectItem>
                  <SelectItem value="archived">Archivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead>Equipo</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Modelo / Serie</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="hidden md:table-cell">Actualización</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                      <div className="flex justify-center items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent"></div>
                        Cargando fichas técnicas...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : fichas?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                      <FileText className="h-12 w-12 mx-auto mb-4 opacity-20" />
                      <p className="text-lg font-medium">No se encontraron fichas técnicas</p>
                      <p className="text-sm">Ajuste los filtros o cree una nueva ficha.</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  fichas?.map((ficha) => (
                    <TableRow 
                      key={ficha.id} 
                      className="cursor-pointer hover:bg-slate-50 transition-colors"
                      onClick={() => setLocation(`/fichas/${ficha.id}`)}
                      data-testid={`ficha-row-${ficha.id}`}
                    >
                      <TableCell className="font-medium text-foreground">{ficha.equipo || "-"}</TableCell>
                      <TableCell>{ficha.cliente || "-"}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span>{ficha.modelo || "-"}</span>
                          <span className="text-xs text-muted-foreground">{ficha.serie || "S/N"}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(ficha.status)}</TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                        <div className="flex flex-col">
                          <span>{format(new Date(ficha.updatedAt), "dd MMM yyyy")}</span>
                          <span className="text-xs">por {ficha.engineerName || "Desconocido"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}