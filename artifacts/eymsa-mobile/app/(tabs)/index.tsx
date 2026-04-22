import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useGetFichas, useGetMe, useCreateUser } from "@workspace/api-client-react";
import { useUser } from "@clerk/clerk-expo";
import { useColors } from "@/hooks/useColors";
import { useEffect } from "react";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const [search, setSearch] = useState("");
  const { user } = useUser();

  const createUser = useCreateUser();
  const { data: fichas, isLoading, refetch } = useGetFichas({
    search: search || undefined,
  });
  const { data: me } = useGetMe();

  useEffect(() => {
    if (user && !me) {
      createUser.mutate({
        data: {
          clerkId: user.id,
          email: user.primaryEmailAddress?.emailAddress ?? "",
          name: user.fullName ?? user.firstName ?? "Usuario",
        },
      });
    }
  }, [user, me]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 84 : insets.bottom + 60;

  const styles = makeStyles(colors, topPad, botPad);
  const firstName = me?.name?.split(" ")[0] ?? user?.firstName ?? "Usuario";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image source={require("@/assets/images/icon.png")} style={styles.headerLogo} resizeMode="contain" />
        <View style={styles.headerRight}>
          <Text style={styles.headerGreeting}>BIENVENIDO</Text>
          <Text style={styles.headerName}>{firstName.toUpperCase()}</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push("/ficha/nueva")}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchBar}>
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar equipos..."
          placeholderTextColor={colors.mutedForeground}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Feather name="x" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={fichas ?? []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!(fichas && fichas.length > 0)}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="file-text" size={40} color={colors.border} />
              <Text style={styles.emptyTitle}>Sin fichas técnicas</Text>
              <Text style={styles.emptySubtitle}>
                {search ? "No se encontraron resultados." : "Crea tu primera ficha técnica."}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isActive = item.status === "active";
            return (
              <TouchableOpacity
                style={[styles.card, isActive && styles.cardActive]}
                onPress={() => router.push(`/ficha/${item.id}`)}
                activeOpacity={0.82}
              >
                <View style={styles.cardIconWrapper}>
                  <Feather name="monitor" size={28} color={isActive ? "#fff" : colors.primary} />
                </View>
                <View style={styles.cardBody}>
                  <Text style={[styles.cardTitle, isActive && styles.cardTitleActive]} numberOfLines={1}>
                    {item.equipo?.toUpperCase() ?? "SIN NOMBRE"}
                  </Text>
                  {item.serie && (
                    <Text style={[styles.cardMeta, isActive && styles.cardMetaActive]}>
                      Serie: {item.serie}
                    </Text>
                  )}
                  {item.updatedAt && (
                    <Text style={[styles.cardMeta, isActive && styles.cardMetaActive]}>
                      Últ. Servicio: {new Date(item.updatedAt).toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" })}
                    </Text>
                  )}
                  <TouchableOpacity style={styles.verBtn} onPress={() => router.push(`/ficha/${item.id}`)}>
                    <Text style={[styles.verBtnText, isActive && styles.verBtnTextActive]}>
                      Ver ficha técnica
                    </Text>
                    <Feather name="chevron-right" size={14} color={isActive ? "#fff" : colors.primary} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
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
    },
    headerLogo: { width: 60, height: 30 },
    headerRight: { flex: 1, marginLeft: 12 },
    headerGreeting: { fontSize: 10, color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
    headerName: { fontSize: 14, color: colors.primary, fontFamily: "Inter_700Bold" },
    addBtn: {
      backgroundColor: colors.primary,
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
    },
    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      margin: 12,
      backgroundColor: "#FFFFFF",
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: colors.border,
      paddingHorizontal: 12,
      height: 44,
      gap: 8,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
    },
    loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
    listContent: { paddingHorizontal: 12, paddingBottom: botPad + 12, gap: 10 },
    emptyState: { alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 12 },
    emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground },
    emptySubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center" },
    card: {
      flexDirection: "row",
      backgroundColor: "#FFFFFF",
      borderRadius: 12,
      padding: 12,
      borderWidth: 1.5,
      borderColor: colors.border,
      gap: 12,
      shadowColor: "#1A4B9B",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    cardActive: {
      backgroundColor: "#C8DEFF",
      borderColor: colors.primary,
    },
    cardIconWrapper: {
      width: 56,
      height: 56,
      borderRadius: 10,
      backgroundColor: "#E8F1FF",
      alignItems: "center",
      justifyContent: "center",
    },
    cardBody: { flex: 1, gap: 2 },
    cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: colors.foreground },
    cardTitleActive: { color: colors.primary },
    cardMeta: { fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground },
    cardMetaActive: { color: "#1A4B9B" },
    verBtn: { flexDirection: "row", alignItems: "center", marginTop: 4, gap: 2, alignSelf: "flex-end" },
    verBtnText: { fontSize: 12, fontFamily: "Inter_500Medium", color: colors.primary },
    verBtnTextActive: { color: colors.primary },
  });
}
