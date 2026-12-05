import { useState } from "react";
import {
        ActivityIndicator,
        Pressable,
        Text,
        TextInput,
        View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useAuth } from "@synthos/shared";
import { useNavigation } from "@react-navigation/native";
import { showActionError } from "../../lib/toastMessages";

import { LOGIN_STYLES } from "./Login.styles";

function LoginScreen() {
        const navigation = useNavigation();
        const { login, loading } = useAuth();
        const [email, setEmail] = useState("");
        const [password, setPassword] = useState("");
        const [error, setError] = useState("");
        const [submitting, setSubmitting] = useState(false);

        const onSubmit = async () => {
                setError("");
                if (!email || !password) {
                        setError("Completá todos los campos.");
                        return;
                }
                setSubmitting(true);
                const result = await login(email, password);
                setSubmitting(false);
                if (!result.success) {
                        showActionError(result.message, "login:error");
                }
        };

        if (loading) {
                return (
                        <View style={LOGIN_STYLES.loadingContainer}>
                                <ActivityIndicator color={LOGIN_STYLES.indicatorColor} />
                                <StatusBar style="light" />
                        </View>
                );
        }

        return (
                <View style={LOGIN_STYLES.main}>
                        <View style={LOGIN_STYLES.card}>
                                <Text style={LOGIN_STYLES.header}>Iniciar sesión</Text>
                                <Text style={LOGIN_STYLES.subtitle}>
                                        Ingresá a tu cuenta de Synthos.
                                </Text>

                                <View style={LOGIN_STYLES.form}>
                                        <View style={LOGIN_STYLES.field}>
                                                <Text style={LOGIN_STYLES.labelText}>Email</Text>
                                                <TextInput
                                                        accessibilityLabel="Email"
                                                        style={LOGIN_STYLES.input}
                                                        placeholder="correo@ejemplo.com"
                                                        placeholderTextColor={LOGIN_STYLES.placeholderTextColor}
                                                        autoCapitalize="none"
                                                        keyboardType="email-address"
                                                        value={email}
                                                        onChangeText={setEmail}
                                                        autoComplete="email"
                                                />
                                        </View>

                                        <View style={LOGIN_STYLES.field}>
                                                <Text style={LOGIN_STYLES.labelText}>Contraseña</Text>
                                                <TextInput
                                                        accessibilityLabel="Contraseña"
                                                        style={LOGIN_STYLES.input}
                                                        placeholder="••••••••"
                                                        placeholderTextColor={LOGIN_STYLES.placeholderTextColor}
                                                        secureTextEntry
                                                        value={password}
                                                        onChangeText={setPassword}
                                                        autoComplete="password"
                                                />
                                        </View>

                                        {error ? (
                                                <View
                                                        style={LOGIN_STYLES.errorContainer}
                                                        accessibilityRole="alert"
                                                        accessibilityLiveRegion="assertive"
                                                >
                                                        <Text style={LOGIN_STYLES.errorText}>{error}</Text>
                                                </View>
                                        ) : null}

                                        <Pressable
                                                style={[
                                                        LOGIN_STYLES.button,
                                                        submitting && LOGIN_STYLES.buttonDisabled,
                                                ]}
                                                onPress={onSubmit}
                                                disabled={submitting}
                                                accessibilityRole="button"
                                                accessibilityState={{ disabled: submitting, busy: submitting }}
                                        >
                                                <Text style={LOGIN_STYLES.buttonText}>
                                                        {submitting ? "Ingresando…" : "Ingresar"}
                                                </Text>
                                        </Pressable>
                                </View>

                                <View style={LOGIN_STYLES.linkContainer}>
                                        <Text style={LOGIN_STYLES.linkText}>¿No tenés cuenta?</Text>
                                        <Pressable accessibilityRole="link" onPress={() => navigation.navigate("Register")}>
                                                <Text style={LOGIN_STYLES.linkAction}>Creá una</Text>
                                        </Pressable>
                                </View>
                        </View>

                        <StatusBar style="light" />
                </View>
        );
}

export default LoginScreen;