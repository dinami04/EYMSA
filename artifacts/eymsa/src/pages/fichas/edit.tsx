import { useGetFicha } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { FichaForm } from "@/components/ficha-form";
import { getGetFichaQueryKey } from "@workspace/api-client-react";

export default function FichaEditPage() {
  const { id } = useParams<{ id: string }>();
  const fichaId = parseInt(id || "0", 10);

  const { data: ficha, isLoading } = useGetFicha(fichaId, {
    query: { enabled: !!fichaId, queryKey: getGetFichaQueryKey(fichaId) }
  });

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Cargando datos de la ficha...</div>;
  }

  if (!ficha) {
    return <div className="p-8 text-center text-destructive">Ficha no encontrada</div>;
  }

  return (
    <div className="container mx-auto py-6 max-w-5xl">
      <FichaForm initialData={ficha} isEditing={true} />
    </div>
  );
}