import { useState } from "react";
import { useGetUsers, useUpdateUserRole } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Shield, Wrench, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { getGetUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetMe } from "@workspace/api-client-react";
import { Redirect } from "wouter";

export default function UsersPage() {
  const { data: currentUser, isLoading: meLoading } = useGetMe();
  const { data: users, isLoading } = useGetUsers();
  const updateUserRole = useUpdateUserRole();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  if (meLoading) return null;
  if (currentUser?.role !== "admin") return <Redirect to="/dashboard" />;

  const handleRoleToggle = (userId: number, currentRole: "admin" | "engineer") => {
    if (userId === currentUser?.id) {
      toast({
        title: "Operación no permitida",
        description: "No puedes cambiar tu propio rol.",
        variant: "destructive"
      });
      return;
    }

    const newRole = currentRole === "admin" ? "engineer" : "admin";
    
    updateUserRole.mutate(
      { id: userId, data: { role: newRole } },
      {
        onSuccess: () => {
          toast({
            title: "Rol actualizado",
            description: `El rol del usuario ha sido cambiado a ${newRole}.`,
          });
          queryClient.invalidateQueries({ queryKey: getGetUsersQueryKey() });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "No se pudo actualizar el rol del usuario.",
            variant: "destructive"
          });
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Gestión de Usuarios</h1>
        <p className="text-muted-foreground">Administre el acceso y roles del personal técnico.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Registrado</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Registro</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Cargando usuarios...</TableCell>
                  </TableRow>
                ) : users?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No hay usuarios registrados.</TableCell>
                  </TableRow>
                ) : (
                  users?.map((user) => (
                    <TableRow key={user.id} data-testid={`user-row-${user.id}`}>
                      <TableCell className="font-medium text-foreground">{user.name}</TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell>
                        {user.role === "admin" ? (
                          <Badge variant="default" className="bg-primary hover:bg-primary/90 flex w-fit items-center gap-1">
                            <Shield className="h-3 w-3" /> Admin
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="flex w-fit items-center gap-1 text-slate-600 border-slate-300">
                            <Wrench className="h-3 w-3" /> Ingeniero
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {format(new Date(user.createdAt), "dd MMM yyyy")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 gap-2 text-xs"
                          onClick={() => handleRoleToggle(user.id, user.role)}
                          disabled={user.id === currentUser?.id || updateUserRole.isPending}
                          data-testid={`btn-toggle-role-${user.id}`}
                        >
                          <RefreshCw className={`h-3 w-3 ${updateUserRole.isPending ? 'animate-spin' : ''}`} />
                          Cambiar a {user.role === 'admin' ? 'Ingeniero' : 'Admin'}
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