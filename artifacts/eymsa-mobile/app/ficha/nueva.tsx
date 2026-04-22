import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useCreateFicha } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";

export default function NuevaFichaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const createFicha = useCreateFicha();

  const [form, setForm] = useState({
    serie: "",
    cliente: "",
    equipo: "",
    modelo: "",
    marca: "",
    ubicacion: "",
    noContrato: "",
    noOrdenServicio: "",
    noProyecto: "",
    ciudad: "",
    estado: "",
    status: "active" as const,
  });

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;
  const styles = makeStyles(colors, topPad, botPad);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleCreate = () => {
    if (!form.cliente.trim() || !form.equipo.trim()) {
      Alert.alert("Datos requeridos", "Cliente y Equipo son obligatorios.");
      return;
    }
    createFicha.mutate(
      { data: form },
      {
        onSuccess: (ficha) => {
          Alert.alert("Éxito", "Ficha creada correctamente.", [
            { text: "Ver ficha", onPress: () => { router.back(); router.push(`/ficha/${ficha.id}`); } },
          ]);
        },
        onError: () => Alert.alert("Error", "No se pudo crear la ficha técnica."),
      }
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nueva Ficha Técnica</Text>
      </View>

      <KeyboardAwareScrollViewCompat style={{ flex: 1 }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>INFORMACIÓN DEL CLIENTE</Text>
          <Field label="Cliente *" value={form.cliente} onChangeText={set("cliente")} placeholder="Nombre del cliente" colors={colors} />
          <Field label="Ciudad" value={form.ciudad} onChangeText={set("ciudad")} placeholder="Ciudad" colors={colors} />
          <Field label="Estado" value={form.estado} onChangeText={set("estado")} placeholder="Estado" colors={colors} />
          <Field label="No. Contrato" value={form.noContrato} onChangeText={set("noContrato")} placeholder="Número de contrato" colors={colors} />
          <Field label="No. Orden de Servicio" value={form.noOrdenServicio} onChangeText={set("noOrdenServicio")} placeholder="OS-12345" colors={colors} />
          <Field label="No. Proyecto" value={form.noProyecto} onChangeText={set("noProyecto")} placeholder="Número de proyecto" colors={colors} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>INFORMACIÓN DEL EQUIPO</Text>
          <Field label="Equipo *" value={form.equipo} onChangeText={set("equipo")} placeholder="Tipo de equipo" colors={colors} />
          <Field label="Modelo" value={form.modelo} onChangeText={set("modelo")} placeholder="Modelo" colors={colors} />
          <Field label="Marca" value={form.marca} onChangeText={set("marca")} placeholder="Fabricante" colors={colors} />
          <Field label="Serie" value={form.serie} onChangeText={set("serie")} placeholder="Número de serie" colors={colors} />
          <Field label="Ubicación" value={form.ubicacion} onChangeText={set("ubicacion")} placeholder="Ubicación del equipo" colors={colors} />
        </View>

        <TouchableOpacity
          style={[styles.createBtn, createFicha.isPending && styles.createBtnDisabled]}
          onPress={handleCreate}
          disabled={createFicha.isPending}
          activeOpacity={0.85}
        >
          {createFicha.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Feather name="save" size={18} color="#fff" />
              <Text style={styles.createBtnText}>CREAR FICHA TÉCNICA</Text>
            </>
          )}
        </TouchableOpacity>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

function Field({ label, value, onChangeText, placeholder, colors }: {
  label: string; value: string; onChangeText: (v: string) => void; placeholder: string; colors: any;
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 11, fontFamily: "Inter_600SemiBold", color: colors.primary, letterSpacing: 0.5, marginBottom: 6 }}>
        {label.toUpperCase()}
      </Text>
      <TextInput
        style={{
          borderWidth: 1.5,
          borderColor: colors.border,
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 10,
          fontSize: 14,
          fontFamily: "Inter_400Regular",
          color: colors.foreground,
          backgroundColor: "#F8FBFF",
        }}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
      />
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
    headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground },
    content: { padding: 12, paddingBottom: botPad + 24, gap: 0 },
    section: {
      backgroundColor: "#FFFFFF",
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    sectionTitle: {
      fontSize: 11,
      fontFamily: "Inter_700Bold",
      color: colors.primary,
      letterSpacing: 0.8,
      marginBottom: 16,
    },
    createBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      gap: 8,
      marginTop: 8,
      marginBottom: 24,
    },
    createBtnDisabled: { opacity: 0.6 },
    createBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 14, letterSpacing: 1 },
  });
}
