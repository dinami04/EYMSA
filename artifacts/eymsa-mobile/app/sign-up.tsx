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
import { useSignUp } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

export default function SignUpScreen() {
  const { signUp, setActive, isLoaded } = useSignUp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();

  const [step, setStep] = useState<"form" | "verify">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;
  const styles = makeStyles(colors, topPad, botPad);

  const handleSignUp = async () => {
    if (!isLoaded) return;
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert("Campos requeridos", "Por favor complete todos los campos.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Las contraseñas no coinciden.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Contraseña muy corta", "La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    setLoading(true);
    try {
      await signUp.create({
        firstName: name.split(" ")[0],
        lastName: name.split(" ").slice(1).join(" ") || undefined,
        emailAddress: email,
        password,
      });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setStep("verify");
    } catch (err: any) {
      const msg = err?.errors?.[0]?.message ?? "No se pudo crear la cuenta. Intente de nuevo.";
      Alert.alert("Error al registrarse", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!isLoaded || !code.trim()) return;
    setLoading(true);
    try {
      const result = await signUp.attemptEmailAddressVerification({ code });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.replace("/(tabs)");
      } else {
        Alert.alert("Error", "Código incorrecto. Intente de nuevo.");
      }
    } catch (err: any) {
      const msg = err?.errors?.[0]?.message ?? "Código inválido.";
      Alert.alert("Verificación fallida", msg);
    } finally {
      setLoading(false);
    }
  };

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
        <Text style={styles.systemTitle}>
          {step === "form" ? "Crear Cuenta" : "Verificar Correo"}
        </Text>
      </View>

      {step === "form" ? (
        <View style={styles.card}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>NOMBRE COMPLETO</Text>
            <View style={styles.inputRow}>
              <Feather name="user" size={18} color={colors.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Ingrese su nombre"
                placeholderTextColor={colors.mutedForeground}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>
          </View>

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
                placeholder="Mínimo 8 caracteres"
                placeholderTextColor={colors.mutedForeground}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                <Feather name={showPassword ? "eye-off" : "eye"} size={18} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>CONFIRMAR CONTRASEÑA</Text>
            <View style={styles.inputRow}>
              <Feather name="lock" size={18} color={colors.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.inputFlex}
                placeholder="Repita su contraseña"
                placeholderTextColor={colors.mutedForeground}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.actionBtn, loading && styles.actionBtnDisabled]}
            onPress={handleSignUp}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.actionBtnText}>CREAR CUENTA</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} style={styles.linkBtn}>
            <Text style={styles.linkText}>¿Ya tiene cuenta? </Text>
            <Text style={[styles.linkText, styles.linkTextBold]}>Iniciar sesión</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.card}>
          <View style={styles.verifyInfo}>
            <Feather name="mail" size={32} color={colors.primary} />
            <Text style={styles.verifyTitle}>Código enviado</Text>
            <Text style={styles.verifySubtitle}>
              Ingrese el código de verificación que enviamos a{"\n"}
              <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>{email}</Text>
            </Text>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>CÓDIGO DE VERIFICACIÓN</Text>
            <View style={styles.inputRow}>
              <Feather name="key" size={18} color={colors.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Ej. 123456"
                placeholderTextColor={colors.mutedForeground}
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                maxLength={6}
                autoFocus
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.actionBtn, loading && styles.actionBtnDisabled]}
            onPress={handleVerify}
            disabled={loading || code.length < 6}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.actionBtnText}>VERIFICAR Y ENTRAR</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setStep("form")} style={styles.linkBtn}>
            <Feather name="arrow-left" size={14} color={colors.primary} />
            <Text style={[styles.linkText, styles.linkTextBold]}> Volver</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>© EYMSA 2026</Text>
      </View>
    </ScrollView>
  );
}

function makeStyles(colors: ReturnType<typeof useColors>, topPad: number, botPad: number) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F0F5FF" },
    contentContainer: {
      flexGrow: 1,
      paddingTop: topPad + 24,
      paddingBottom: botPad + 24,
      paddingHorizontal: 24,
      alignItems: "center",
    },
    logoSection: { alignItems: "center", marginBottom: 28 },
    logo: { width: 120, height: 60, marginBottom: 8 },
    companySubtitle: {
      fontSize: 11,
      color: colors.primary,
      fontFamily: "Inter_600SemiBold",
      letterSpacing: 0.5,
      marginBottom: 6,
    },
    systemTitle: {
      fontSize: 20,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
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
    fieldGroup: { marginBottom: 18 },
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
    actionBtn: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      height: 52,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 8,
      marginBottom: 16,
    },
    actionBtnDisabled: { opacity: 0.6 },
    actionBtnText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontFamily: "Inter_700Bold",
      letterSpacing: 1,
    },
    linkBtn: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 4,
    },
    linkText: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    linkTextBold: {
      color: colors.primary,
      fontFamily: "Inter_600SemiBold",
    },
    verifyInfo: {
      alignItems: "center",
      marginBottom: 24,
      gap: 8,
    },
    verifyTitle: {
      fontSize: 18,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    verifySubtitle: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      lineHeight: 20,
    },
    footer: { alignItems: "center", marginTop: "auto" as any },
    footerText: { fontSize: 13, color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
  });
}
