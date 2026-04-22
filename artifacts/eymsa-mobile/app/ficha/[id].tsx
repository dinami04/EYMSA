import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Alert,
  Platform,
  FlatList,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import {
  useGetFicha,
  useGetFichaBitacora,
  useCreateBitacoraEntry,
  useGetFichaMantenimientos,
} from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";

type Tab = "datos" | "cliente" | "tecnico" | "historial";

export default function FichaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<Tab>("datos");
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [entryFecha, setEntryFecha] = useState("");
  const [entryDesc, setEntryDesc] = useState("");
  const [entryOrden, setEntryOrden] = useState("");

  const fichaId = Number(id);
  const { data: ficha, isLoading } = useGetFicha(fichaId);
  const { data: bitacora, refetch: refetchBitacora } = useGetFichaBitacora(fichaId);
  const { data: mantenimientos } = useGetFichaMantenimientos(fichaId);
  const createEntry = useCreateBitacoraEntry();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;
  const styles = makeStyles(colors, topPad, botPad);

  const handleAddEntry = () => {
    if (!entryFecha || !entryDesc) return;
    createEntry.mutate(
      { id: fichaId, data: { fecha: entryFecha, descripcion: entryDesc, ordenServicio: entryOrden || null } },
      {
        onSuccess: () => {
          refetchBitacora();
          setEntryFecha("");
          setEntryDesc("");
          setEntryOrden("");
          setShowAddEntry(false);
        },
        onError: () => Alert.alert("Error", "No se pudo registrar el servicio."),
      }
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!ficha) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center" }]}>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium" }}>Ficha no encontrada</Text>
      </View>
    );
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "datos", label: "Datos" },
    { key: "cliente", label: "Cliente" },
    { key: "tecnico", label: "Técnico" },
    { key: "historial", label: "Historial" },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Ficha Técnica</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>{ficha.equipo ?? "Sin nombre"}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: ficha.status === "active" ? "#D1FAE5" : "#FEF3C7" }]}>
          <Text style={[styles.statusText, { color: ficha.status === "active" ? "#059669" : "#D97706" }]}>
            {ficha.status === "active" ? "Activo" : ficha.status === "draft" ? "Borrador" : "Archivado"}
          </Text>
        </View>
      </View>

      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {activeTab === "datos" && (
          <View style={styles.section}>
            <SectionTitle title="Datos del Equipo y Técnico" colors={colors} />
            <DataRow label="Modelo" value={ficha.modelo} colors={colors} />
            <DataRow label="Marca" value={ficha.marca} colors={colors} />
            <DataRow label="Serie" value={ficha.serie} colors={colors} />
            <DataRow label="Tipo" value={ficha.tipo} colors={colors} />
            <DataRow label="Estado" value={ficha.status} colors={colors} />
            <DataRow label="Ubicación" value={ficha.ubicacion} colors={colors} />
            <DataRow label="Fecha Instalación" value={ficha.fechaTerminoInstalacion} colors={colors} />
            <DataRow label="Fin Garantía" value={ficha.finGarantiaProgramada} colors={colors} />
          </View>
        )}

        {activeTab === "cliente" && (
          <View style={styles.section}>
            <SectionTitle title="Datos del Cliente y Técnico" colors={colors} />
            <DataRow label="Cliente" value={ficha.cliente} colors={colors} />
            <DataRow label="No. Contrato" value={ficha.noContrato} colors={colors} />
            <DataRow label="No. Orden Servicio" value={ficha.noOrdenServicio} colors={colors} />
            <DataRow label="No. Proyecto" value={ficha.noProyecto} colors={colors} />
            <DataRow label="No. Cliente" value={ficha.noCliente} colors={colors} />
            <DataRow label="Dirección" value={ficha.direccion} colors={colors} />
            <DataRow label="Ciudad" value={ficha.ciudad} colors={colors} />
            <DataRow label="Estado/Prov." value={ficha.estado} colors={colors} />
            <DataRow label="Ingeniero" value={ficha.engineerName} colors={colors} />
          </View>
        )}

        {activeTab === "tecnico" && (
          <View style={styles.section}>
            <SectionTitle title="Características Técnicas" colors={colors} />
            <DataRow label="Mesa" value={ficha.mesa} colors={colors} />
            <DataRow label="Alimentación" value={ficha.alimentacion} colors={colors} />
            <DataRow label="Frecuencia" value={ficha.frecuencia} colors={colors} />
            <DataRow label="Potencia" value={ficha.potencia} colors={colors} />
            <DataRow label="KVP" value={ficha.kvp} colors={colors} />
            <DataRow label="Generador" value={ficha.generador} colors={colors} />
            <DataRow label="Tubo Potencia" value={ficha.tuboPotencia} colors={colors} />
            <DataRow label="Tensión Máx." value={ficha.tensionMax} colors={colors} />
            <DataRow label="Serie Inserto" value={ficha.serieInserto} colors={colors} />
            <DataRow label="Serie Housing" value={ficha.serieHousing} colors={colors} />
            <SectionTitle title="Condiciones Ambientales" colors={colors} />
            <DataRow label="Temperatura" value={ficha.rangoTemperaturaAmbiente} colors={colors} />
            <DataRow label="Humedad Relativa" value={ficha.humedadRelativa} colors={colors} />
            <DataRow label="Presión Atm." value={ficha.presionAtmosferica} colors={colors} />
            <SectionTitle title="Equipos Adicionales" colors={colors} />
            <DataRow label="Accesorios" value={ficha.equiposAdicionalesNombre} colors={colors} />
          </View>
        )}

        {activeTab === "historial" && (
          <View style={styles.section}>
            <SectionTitle title="Mantenimientos" colors={colors} />
            {mantenimientos && mantenimientos.length > 0 ? (
              <View style={styles.table}>
                <View style={[styles.tableRow, styles.tableHeader]}>
                  <Text style={[styles.tableCell, styles.tableCellHeader, { flex: 2 }]}>Fecha</Text>
                  <Text style={[styles.tableCell, styles.tableCellHeader]}>Prog.</Text>
                  <Text style={[styles.tableCell, styles.tableCellHeader]}>Cumple</Text>
                </View>
                {mantenimientos.map((m) => (
                  <View key={m.id} style={styles.tableRow}>
                    <Text style={[styles.tableCell, { flex: 2 }]}>{m.mesAnio}</Text>
                    <Text style={styles.tableCell}>{m.programada ?? "—"}</Text>
                    <Text style={styles.tableCell}>{m.cumple ?? "—"}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>Sin mantenimientos registrados</Text>
            )}

            <SectionTitle title="Bitácora de Servicio" colors={colors} />
            {bitacora?.map((entry) => (
              <View key={entry.id} style={styles.bitacoraCard}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                  <Text style={styles.bitacoraFecha}>{entry.fecha}</Text>
                  {entry.ordenServicio && (
                    <Text style={styles.bitacoraOrden}>OS: {entry.ordenServicio}</Text>
                  )}
                </View>
                <Text style={styles.bitacoraDesc}>{entry.descripcion}</Text>
              </View>
            ))}
            {(!bitacora || bitacora.length === 0) && (
              <Text style={styles.emptyText}>Sin entradas en bitácora</Text>
            )}

            {showAddEntry ? (
              <View style={styles.addEntryForm}>
                <Text style={styles.addEntryTitle}>Registrar Servicio</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Fecha (ej. 22/04/2026)"
                  placeholderTextColor={colors.mutedForeground}
                  value={entryFecha}
                  onChangeText={setEntryFecha}
                />
                <TextInput
                  style={[styles.formInput, { height: 80, textAlignVertical: "top" }]}
                  placeholder="Descripción del servicio"
                  placeholderTextColor={colors.mutedForeground}
                  value={entryDesc}
                  onChangeText={setEntryDesc}
                  multiline
                />
                <TextInput
                  style={styles.formInput}
                  placeholder="No. Orden de Servicio (opcional)"
                  placeholderTextColor={colors.mutedForeground}
                  value={entryOrden}
                  onChangeText={setEntryOrden}
                />
                <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                  <TouchableOpacity
                    style={[styles.formBtn, { flex: 1, backgroundColor: colors.border }]}
                    onPress={() => setShowAddEntry(false)}
                  >
                    <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.formBtn, { flex: 1, backgroundColor: colors.primary }]}
                    onPress={handleAddEntry}
                    disabled={createEntry.isPending}
                  >
                    {createEntry.isPending ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Guardar</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity style={styles.registrarBtn} onPress={() => setShowAddEntry(true)} activeOpacity={0.85}>
                <Feather name="plus-circle" size={18} color="#fff" />
                <Text style={styles.registrarBtnText}>REGISTRAR SERVICIO</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function SectionTitle({ title, colors }: { title: string; colors: any }) {
  return (
    <Text style={{ fontSize: 13, fontFamily: "Inter_700Bold", color: colors.primary, textTransform: "uppercase", letterSpacing: 0.5, marginTop: 12, marginBottom: 8 }}>
      {title}
    </Text>
  );
}

function DataRow({ label, value, colors }: { label: string; value?: string | null; colors: any }) {
  if (!value) return null;
  return (
    <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 10, gap: 8, alignItems: "flex-start" }}>
      <Feather name="chevron-right" size={14} color={colors.primary} style={{ marginTop: 2 }} />
      <Text style={{ width: 120, fontSize: 12, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>{label}</Text>
      <Text style={{ flex: 1, fontSize: 13, fontFamily: "Inter_500Medium", color: colors.foreground }}>{value}</Text>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useColors>, topPad: number, botPad: number) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F0F5FF" },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingTop: topPad + 12,
      paddingBottom: 12,
      paddingHorizontal: 16,
      backgroundColor: "#FFFFFF",
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 12,
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground },
    headerSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
    tabBar: {
      flexDirection: "row",
      backgroundColor: "#FFFFFF",
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tab: {
      flex: 1,
      paddingVertical: 12,
      alignItems: "center",
      borderBottomWidth: 2,
      borderBottomColor: "transparent",
    },
    tabActive: { borderBottomColor: colors.primary },
    tabText: { fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground },
    tabTextActive: { color: colors.primary, fontFamily: "Inter_700Bold" },
    scrollContent: { paddingBottom: botPad + 24 },
    section: {
      backgroundColor: "#FFFFFF",
      margin: 12,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    table: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, overflow: "hidden" },
    tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: colors.border },
    tableHeader: { backgroundColor: colors.secondary },
    tableCell: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", color: colors.foreground, padding: 8 },
    tableCellHeader: { fontFamily: "Inter_600SemiBold", color: colors.primary },
    bitacoraCard: {
      backgroundColor: colors.secondary,
      borderRadius: 8,
      padding: 12,
      marginBottom: 8,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    bitacoraFecha: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: colors.primary },
    bitacoraOrden: { fontSize: 11, fontFamily: "Inter_500Medium", color: colors.mutedForeground },
    bitacoraDesc: { fontSize: 13, fontFamily: "Inter_400Regular", color: colors.foreground },
    emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center", paddingVertical: 16 },
    addEntryForm: {
      backgroundColor: colors.secondary,
      borderRadius: 10,
      padding: 14,
      marginTop: 12,
      gap: 8,
    },
    addEntryTitle: { fontSize: 14, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 4 },
    formInput: {
      backgroundColor: "#FFFFFF",
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
    },
    formBtn: {
      borderRadius: 8,
      padding: 12,
      alignItems: "center",
    },
    registrarBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
      borderRadius: 10,
      padding: 14,
      gap: 8,
      marginTop: 16,
    },
    registrarBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 14, letterSpacing: 0.5 },
  });
}
