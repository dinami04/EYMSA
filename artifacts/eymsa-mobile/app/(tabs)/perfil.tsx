import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useGetMe } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";

export default function PerfilScreen() {
  const { signOut } = useAuth();
  const { user } = useUser();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { data: me } = useGetMe();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 84 : insets.bottom + 60;

  const handleSignOut = () => {
    Alert.alert("Cerrar sesión", "¿Está seguro que desea salir?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Salir", style: "destructive", onPress: () => signOut() },
    ]);
  };

  const styles = makeStyles(colors, topPad, botPad);
  const roleLabel = me?.role === "admin" ? "Administrador" : "Ingeniero";
  const roleColor = me?.role === "admin" ? colors.accent : colors.success;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Perfil</Text>
      </View>

      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Feather name="user" size={40} color={colors.primary} />
        </View>
        <Text style={styles.userName}>{me?.name ?? user?.fullName ?? "Usuario"}</Text>
        <View style={[styles.roleBadge, { backgroundColor: roleColor + "20", borderColor: roleColor }]}>
          <Text style={[styles.roleText, { color: roleColor }]}>{roleLabel}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <InfoRow icon="mail" label="Correo" value={me?.email ?? user?.primaryEmailAddress?.emailAddress ?? "—"} colors={colors} />
        <InfoRow icon="shield" label="Rol" value={roleLabel} colors={colors} />
      </View>

      <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut} activeOpacity={0.85}>
        <Feather name="log-out" size={18} color="#EF4444" />
        <Text style={styles.signOutText}>Cerrar Sesión</Text>
      </TouchableOpacity>

      <Text style={styles.version}>EYMSA v1.0.0 · Technical Information System</Text>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value, colors }: { icon: keyof typeof Feather.glyphMap; label: string; value: string; colors: any }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border, gap: 12 }}>
      <Feather name={icon} size={18} color={colors.primary} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 11, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>{label}</Text>
        <Text style={{ fontSize: 14, fontFamily: "Inter_500Medium", color: colors.foreground, marginTop: 2 }}>{value}</Text>
      </View>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useColors>, topPad: number, botPad: number) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F0F5FF" },
    content: { paddingBottom: botPad + 24 },
    header: {
      paddingTop: topPad + 16,
      paddingHorizontal: 16,
      paddingBottom: 12,
      backgroundColor: "#FFFFFF",
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: colors.foreground },
    avatarSection: { alignItems: "center", padding: 32, backgroundColor: "#FFFFFF", marginBottom: 8 },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
    userName: { fontSize: 20, fontFamily: "Inter_700Bold", color: colors.foreground, marginBottom: 8 },
    roleBadge: {
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 20,
      borderWidth: 1,
    },
    roleText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
    section: { backgroundColor: "#FFFFFF", marginHorizontal: 12, marginBottom: 8, borderRadius: 12, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border },
    signOutBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      margin: 16,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: "#EF4444",
      backgroundColor: "#FFF5F5",
    },
    signOutText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#EF4444" },
    version: { textAlign: "center", fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground, paddingBottom: 8 },
    success: colors.success,
  });
}
