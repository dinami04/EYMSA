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
import { useCreateUser } from "@workspace/api-client-react";

export default function SignUpScreen() {
  const { signUp, setActive, isLoaded } = useSignUp();
  const createUser = useCreateUser();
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
      await signUp.create({ emailAddress: email.trim().toLowerCase(), password });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setStep("verify");
    } catch (err: any) {
      const clerkMsg = err?.errors?.[0]?.longMessage ?? err?.errors?.[0]?.message;
      Alert.alert(
        "Error al registrarse",
        clerkMsg ?? "No se pudo crear la cuenta. Verifique los datos e intente de nuevo."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!isLoaded || code.trim().length < 6) return;
    setLoading(true);
    try {
      const result = await signUp.attemptEmailAddressVerification({ code: code.trim() });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        createUser.mutate(
          { data: { clerkId: result.createdUserId ?? "", email: email.trim().toLowerCase(), name: name.trim() } },
          { onSettled: () => router.replace("/(tabs)") }
        );
      } else {
        Alert.alert("Verificación incompleta", "Estado: " + result.status + ". Intente de nuevo.");
      }
    } catch (err: any) {
      const clerkMsg = err?.errors?.[0]?.longMessage ?? err?.errors?.[0]?.message;
      Alert.alert("Código inválido", clerkMsg ?? "El código es incorrecto o expiró. Intente de nuevo.");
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
          <Field
            label="NOMBRE COMPLETO"
            icon="user"
            placeholder="Ej. Juan Pérez"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            colors={colors}
          />
          <Field
            label="CORREO ELECTRÓNICO"
            icon="mail"
            placeholder="correo@empresa.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            colors={colors}
          />
          <Field
            label="CONTRASEÑA"
            icon="lock"
            placeholder="Mínimo 8 caracteres"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            colors={colors}
            rightElement={
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 4 }}>
                <Feather name={showPassword ? "eye-off" : "eye"} size={18} color={colors.mutedForeground} />
              </TouchableOpacity>
            }
          />
          <Field
            label="CONFIRMAR CONTRASEÑA"
            icon="lock"
            placeholder="Repita su contraseña"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            colors={colors}
          />

          <TouchableOpacity
            style={[styles.actionBtn, (loading || !name || !email || !password || !confirmPassword) && styles.actionBtnDisabled]}
            onPress={handleSignUp}
            disabled={loading || !name.trim() || !email.trim() || !password || !confirmPassword}
            activeOpacity={0.85}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionBtnText}>CREAR CUENTA</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} style={styles.linkBtn}>
            <Text style={styles.linkText}>¿Ya tiene cuenta? </Text>
            <Text style={[styles.linkText, styles.linkBold]}>Iniciar sesión</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.card}>
          <View style={styles.verifyInfo}>
            <View style={styles.verifyIcon}>
              <Feather name="mail" size={28} color={colors.primary} />
            </View>
            <Text style={styles.verifyTitle}>Revise su correo</Text>
            <Text style={styles.verifySubtitle}>
              Enviamos un código de 6 dígitos a{"\n"}
              <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold" }}>{email}</Text>
            </Text>
          </View>

          <Field
            label="CÓDIGO DE VERIFICACIÓN"
            icon="key"
            placeholder="123456"
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
            keyboardType="number-pad"
            colors={colors}
            autoFocus
          />

          <TouchableOpacity
            style={[styles.actionBtn, (loading || code.length < 6) && styles.actionBtnDisabled]}
            onPress={handleVerify}
            disabled={loading || code.length < 6}
            activeOpacity={0.85}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionBtnText}>VERIFICAR Y ENTRAR</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => { setStep("form"); setCode(""); }} style={styles.linkBtn}>
            <Feather name="arrow-left" size={14} color={colors.primary} />
            <Text style={[styles.linkText, styles.linkBold]}> Volver al formulario</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.footer}>© EYMSA 2026</Text>
    </ScrollView>
  );
}

function Field({
  label, icon, placeholder, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize,
  autoComplete, rightElement, colors, autoFocus,
}: {
  label: string; icon: keyof typeof Feather.glyphMap; placeholder: string;
  value: string; onChangeText: (v: string) => void;
  secureTextEntry?: boolean; keyboardType?: any; autoCapitalize?: any;
  autoComplete?: any; rightElement?: React.ReactNode; colors: any; autoFocus?: boolean;
}) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 11, fontFamily: "Inter_700Bold", color: colors.primary, letterSpacing: 0.8, marginBottom: 8 }}>
        {label}
      </Text>
      <View style={{
        flexDirection: "row", alignItems: "center",
        borderWidth: 1.5, borderColor: colors.border, borderRadius: 10,
        backgroundColor: "#F8FBFF", paddingHorizontal: 12, height: 50,
      }}>
        <Feather name={icon} size={18} color={colors.primary} style={{ marginRight: 10 }} />
        <TextInput
          style={{ flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: colors.foreground }}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
        />
        {rightElement}
      </View>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useColors>, topPad: number, botPad: number) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F0F5FF" },
    contentContainer: {
      flexGrow: 1, paddingTop: topPad + 24, paddingBottom: botPad + 24,
      paddingHorizontal: 24, alignItems: "center",
    },
    logoSection: { alignItems: "center", marginBottom: 28 },
    logo: { width: 120, height: 60, marginBottom: 8 },
    companySubtitle: {
      fontSize: 11, color: colors.primary, fontFamily: "Inter_600SemiBold",
      letterSpacing: 0.5, marginBottom: 6,
    },
    systemTitle: { fontSize: 20, color: colors.foreground, fontFamily: "Inter_700Bold", textAlign: "center" },
    card: {
      backgroundColor: "#FFFFFF", borderRadius: 16, padding: 24, width: "100%",
      shadowColor: "#1A4B9B", shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08, shadowRadius: 12, elevation: 4, marginBottom: 24,
    },
    actionBtn: {
      backgroundColor: colors.primary, borderRadius: 10, height: 52,
      alignItems: "center", justifyContent: "center", marginTop: 8, marginBottom: 16,
    },
    actionBtnDisabled: { opacity: 0.5 },
    actionBtnText: { color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_700Bold", letterSpacing: 1 },
    linkBtn: { flexDirection: "row", justifyContent: "center", alignItems: "center", paddingVertical: 4 },
    linkText: { fontSize: 14, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    linkBold: { color: colors.primary, fontFamily: "Inter_600SemiBold" },
    verifyInfo: { alignItems: "center", marginBottom: 24, gap: 10 },
    verifyIcon: {
      width: 64, height: 64, borderRadius: 32,
      backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center",
    },
    verifyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground },
    verifySubtitle: {
      fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground,
      textAlign: "center", lineHeight: 20,
    },
    footer: {
      fontSize: 13, color: colors.mutedForeground, fontFamily: "Inter_500Medium",
      marginTop: "auto" as any, paddingTop: 16,
    },
  });
}
