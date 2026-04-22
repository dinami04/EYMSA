import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useGetFichas } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";

export default function BuscarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const [search, setSearch] = useState("");
  const [submitted, setSubmitted] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 84 : insets.bottom + 60;

  const { data: fichas, isLoading } = useGetFichas({
    search: submitted || undefined,
  });

  const styles = makeStyles(colors, topPad, botPad);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Buscar Equipos</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Feather name="search" size={18} color={colors.primary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Equipo, cliente, serie, modelo..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={() => setSubmitted(search)}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => { setSearch(""); setSubmitted(""); }}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={styles.searchBtn}
          onPress={() => setSubmitted(search)}
          activeOpacity={0.8}
        >
          <Text style={styles.searchBtnText}>Buscar</Text>
        </TouchableOpacity>
      </View>

      {isLoading && submitted ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : submitted ? (
        <FlatList
          data={fichas ?? []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="search" size={36} color={colors.border} />
              <Text style={styles.emptyText}>Sin resultados para "{submitted}"</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.resultItem}
              onPress={() => router.push(`/ficha/${item.id}`)}
              activeOpacity={0.82}
            >
              <View style={styles.resultIcon}>
                <Feather name="monitor" size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.resultTitle}>{item.equipo ?? "Sin nombre"}</Text>
                <Text style={styles.resultMeta}>
                  {[item.cliente, item.serie].filter(Boolean).join(" · ")}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        />
      ) : (
        <View style={styles.placeholder}>
          <Feather name="file-text" size={48} color={colors.border} />
          <Text style={styles.placeholderText}>Escribe para buscar fichas técnicas</Text>
        </View>
      )}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useColors>, topPad: number, botPad: number) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F0F5FF" },
    header: {
      paddingTop: topPad + 16,
      paddingHorizontal: 16,
      paddingBottom: 12,
      backgroundColor: "#FFFFFF",
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: colors.foreground },
    searchContainer: { flexDirection: "row", gap: 8, padding: 12 },
    searchBar: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#FFFFFF",
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: colors.border,
      paddingHorizontal: 12,
      height: 44,
      gap: 8,
    },
    searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground },
    searchBtn: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingHorizontal: 16,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    searchBtnText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 13 },
    loading: { flex: 1, alignItems: "center", justifyContent: "center" },
    listContent: { paddingHorizontal: 12, paddingBottom: botPad + 12, gap: 8 },
    emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
    emptyText: { fontSize: 14, fontFamily: "Inter_500Medium", color: colors.mutedForeground, textAlign: "center" },
    resultItem: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#FFFFFF",
      borderRadius: 10,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    resultIcon: {
      width: 44,
      height: 44,
      borderRadius: 10,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
    },
    resultTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground },
    resultMeta: { fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground, marginTop: 2 },
    placeholder: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
    placeholderText: { fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center", paddingHorizontal: 32 },
  });
}
