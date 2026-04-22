import { useGetDashboardStats, useGetRecentFichas } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Users, Clock, CheckCircle, Activity, Archive } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { format } from "date-fns";

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recentFichas, isLoading: fichasLoading } = useGetRecentFichas({ limit: 5 });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="default" className="bg-green-600 hover:bg-green-700">Activo</Badge>;
      case "draft":
        return <Badge variant="secondary">Borrador</Badge>;
      case "archived":
        return <Badge variant="destructive" className="bg-amber-600 hover:bg-amber-700">Archivado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Resumen de la plataforma y fichas técnicas recientes.</p>
        </div>
      </div>

      {statsLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-4 w-4 bg-muted rounded-full"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/4 mt-2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Fichas Activas</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground" data-testid="stat-active">{stats?.fichasActivas || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">De {stats?.totalFichas || 0} en total</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Borradores</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground" data-testid="stat-draft">{stats?.fichasDraft || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Archivadas</CardTitle>
              <Archive className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground" data-testid="stat-archived">{stats?.fichasArchivadas || 0}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Ingenieros</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground" data-testid="stat-engineers">{stats?.totalIngenieros || 0}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" /> 
            Actividad Reciente
          </CardTitle>
        </CardHeader>
        <CardContent>
          {fichasLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 h-16 bg-muted/50 rounded-lg animate-pulse"></div>
              ))}
            </div>
          ) : recentFichas && recentFichas.length > 0 ? (
            <div className="space-y-4">
              {recentFichas.map((ficha) => (
                <Link key={ficha.id} href={`/fichas/${ficha.id}`}>
                  <div className="flex items-center justify-between p-4 bg-white hover:bg-slate-50 border rounded-lg transition-colors cursor-pointer" data-testid={`recent-ficha-${ficha.id}`}>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{ficha.equipo || "Equipo sin nombre"}</span>
                        {getStatusBadge(ficha.status)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {ficha.cliente || "Cliente no especificado"} • {ficha.modelo || "Modelo no especificado"}
                      </div>
                    </div>
                    <div className="text-right space-y-1 hidden md:block">
                      <div className="text-sm text-foreground flex items-center justify-end gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(ficha.updatedAt), "dd MMM, yyyy")}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        por {ficha.engineerName || "Desconocido"}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-8 w-8 mx-auto mb-3 opacity-20" />
              <p>No hay fichas recientes.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}