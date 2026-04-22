import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useSignIn } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

export default function SignInScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (!isLoaded || !email || !password) return;
    setLoading(true);
    try {
      const result = await signIn.create({ identifier: email, password });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.replace("/(tabs)");
      }
    } catch (err: any) {
      const msg = err?.errors?.[0]?.message ?? "Credenciales inválidas. Intente de nuevo.";
      Alert.alert("Error de inicio de sesión", msg);
    } finally {
      setLoading(false);
    }
  };

  const styles = makeStyles(colors, insets);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.logoSection}>
        <Image
          source={require("@/assets/images/icon.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.companySubtitle}>ELECTRÓNICA Y MEDICINA, S.A.</Text>
        <Text style={styles.systemTitle}>Sistema Técnico de Información</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>CORREO ELECTRÓNICO</Text>
          <View style={styles.inputRow}>
            <Feather name="mail" size={18} color={colors.primary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Ingrese su correo"
              placeholderTextColor={colors.mutedForeground}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>CONTRASEÑA</Text>
          <View style={styles.inputRow}>
            <Feather name="lock" size={18} color={colors.primary} style={styles.inputIcon} />
            <TextInput
              style={styles.inputFlex}
              placeholder="Ingrese su contraseña"
              placeholderTextColor={colors.mutedForeground}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoComplete="password"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
              <Feather name={showPassword ? "eye-off" : "eye"} size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
          onPress={handleSignIn}
          disabled={loading || !email || !password}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginBtnText}>INICIAR SESIÓN</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push("/sign-up")} style={styles.signUpLink}>
          <Text style={styles.signUpLinkText}>¿No tiene cuenta? </Text>
          <Text style={[styles.signUpLinkText, styles.signUpLinkBold]}>Crear cuenta</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>© EYMSA 2026</Text>
        <Text style={styles.footerSub}>Technical Information System</Text>
      </View>
    </ScrollView>
  );
}

function makeStyles(colors: ReturnType<typeof useColors>, insets: ReturnType<typeof import("react-native-safe-area-context").useSafeAreaInsets>) {
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F0F5FF" },
    contentContainer: {
      flexGrow: 1,
      paddingTop: topPad + 24,
      paddingBottom: botPad + 24,
      paddingHorizontal: 24,
      alignItems: "center",
    },
    logoSection: { alignItems: "center", marginBottom: 32 },
    logo: { width: 120, height: 60, marginBottom: 8 },
    companySubtitle: {
      fontSize: 11,
      color: colors.primary,
      fontFamily: "Inter_600SemiBold",
      letterSpacing: 0.5,
      marginBottom: 8,
    },
    systemTitle: {
      fontSize: 18,
      color: colors.foreground,
      fontFamily: "Inter_500Medium",
      textAlign: "center",
    },
    card: {
      backgroundColor: "#FFFFFF",
      borderRadius: 16,
      padding: 24,
      width: "100%",
      shadowColor: "#1A4B9B",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
      marginBottom: 24,
    },
    fieldGroup: { marginBottom: 20 },
    fieldLabel: {
      fontSize: 11,
      fontFamily: "Inter_700Bold",
      color: colors.primary,
      letterSpacing: 0.8,
      marginBottom: 8,
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 10,
      backgroundColor: "#F8FBFF",
      paddingHorizontal: 12,
      height: 48,
    },
    inputIcon: { marginRight: 8 },
    input: {
      flex: 1,
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
    },
    inputFlex: {
      flex: 1,
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
    },
    eyeBtn: { padding: 4 },
    loginBtn: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      height: 52,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 8,
    },
    loginBtnDisabled: { opacity: 0.6 },
    loginBtnText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontFamily: "Inter_700Bold",
      letterSpacing: 1,
    },
    signUpLink: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 14,
    },
    signUpLinkText: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    signUpLinkBold: {
      color: colors.primary,
      fontFamily: "Inter_600SemiBold",
    },
    footer: { alignItems: "center", marginTop: "auto" as any },
    footerText: { fontSize: 13, color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
    footerSub: { fontSize: 11, color: colors.mutedForeground, fontFamily: "Inter_400Regular", marginTop: 2 },
  });
}
