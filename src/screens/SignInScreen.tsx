import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuth } from "../context/auth-context";
import { goBackSafe } from "../components/ScreenHeader";
import { changePassword } from "../database/users";

const COLORS = {
  brown: "#75452F",
  orange: "#C66B35",
  cream: "#F5E9D8",
  white: "#FFFDF9",
  background: "#F8F5EF",
  text: "#3D3029",
  muted: "#8C8179",
};

const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
};

/** Where to go after a successful sign in */
function finishSignIn(next?: string) {
  try {
    if (next === "profile") {
      router.dismissTo("/profile");
    } else {
      router.dismissAll();
      router.replace("/home");
    }
  } catch {
    router.replace("/home");
  }
}

export default function SignInScreen() {
  const { signIn } = useAuth();
  const { next } = useLocalSearchParams<{ next?: string }>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [forgotMode, setForgotMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  // SIGN IN FUNCTIONALITY
  const handleSignIn = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      Alert.alert(
        "Missing Information",
        "Please enter your email and password.",
      );
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      // Verify credentials using existing AuthContext
      await signIn(cleanEmail, password);

      Alert.alert("Welcome Back!", "You have signed in successfully.", [
        {
          text: "Continue",
          onPress: () => finishSignIn(next),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Sign In Failed",
        error instanceof Error
          ? error.message
          : "Invalid email or password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // FORGOT PASSWORD FUNCTIONALITY
  const handleForgotPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      Alert.alert(
        "Email Required",
        "Please enter your registered email address.",
      );
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    if (!newPassword || !confirmPassword) {
      Alert.alert(
        "Missing Information",
        "Please fill in both password fields.",
      );
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert(
        "Weak Password",
        "New password must contain at least 8 characters.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Password Mismatch", "Both passwords must match.");
      return;
    }

    try {
      setLoading(true);

      // Update password in existing user storage
      await changePassword(cleanEmail, newPassword);

      Alert.alert(
        "Password Updated",
        "Your password has been changed successfully. You can now sign in.",
        [
          {
            text: "OK",
            onPress: () => {
              setForgotMode(false);
              setPassword("");
              setNewPassword("");
              setConfirmPassword("");
              setShowNewPassword(false);
            },
          },
        ],
      );
    } catch (error) {
      Alert.alert(
        "Password Reset Failed",
        error instanceof Error
          ? error.message
          : "Unable to update password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // RETURN TO SIGN IN
  const handleCancelReset = () => {
    setForgotMode(false);
    setNewPassword("");
    setConfirmPassword("");
    setShowNewPassword(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={goBackSafe}
          disabled={loading}
        >
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>GF</Text>
          </View>

          <Text style={styles.title}>
            {forgotMode ? "Reset Password" : "Welcome Back"}
          </Text>

          <Text style={styles.subtitle}>
            {forgotMode
              ? "Create a new password for your account"
              : "Sign in to continue your food journey"}
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email Address</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor={COLORS.muted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />

          {!forgotMode ? (
            <>
              <Text style={styles.label}>Password</Text>

              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  placeholderTextColor={COLORS.muted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                  onSubmitEditing={handleSignIn}
                  returnKeyType="done"
                />

                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  <Text style={styles.showText}>
                    {showPassword ? "Hide" : "Show"}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.forgotButton}
                onPress={() => setForgotMode(true)}
                disabled={loading}
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.mainButton, loading && styles.disabledButton]}
                onPress={handleSignIn}
                disabled={loading}
              >
                <Text style={styles.mainButtonText}>
                  {loading ? "Please wait..." : "Sign In"}
                </Text>
              </TouchableOpacity>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Don't have an account? </Text>

                <TouchableOpacity
                  onPress={() => router.push({ pathname: "/sign-up", params: { next } } as any)}
                  disabled={loading}
                >
                  <Text style={styles.linkText}>Create Account</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.label}>New Password</Text>

              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter new password"
                  placeholderTextColor={COLORS.muted}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showNewPassword}
                  editable={!loading}
                />

                <TouchableOpacity
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  disabled={loading}
                >
                  <Text style={styles.showText}>
                    {showNewPassword ? "Hide" : "Show"}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Confirm New Password</Text>

              <TextInput
                style={styles.input}
                placeholder="Confirm new password"
                placeholderTextColor={COLORS.muted}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showNewPassword}
                editable={!loading}
              />

              <TouchableOpacity
                style={[styles.mainButton, loading && styles.disabledButton]}
                onPress={handleForgotPassword}
                disabled={loading}
              >
                <Text style={styles.mainButtonText}>
                  {loading ? "Please wait..." : "Update Password"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancelReset}
                disabled={loading}
              >
                <Text style={styles.cancelText}>Back to Sign In</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <Text style={styles.bottomText}>
          GulbergFoodiz • Good Food, Good Mood
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 45,
    paddingBottom: 25,
  },

  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 8,
  },

  backText: {
    color: COLORS.brown,
    fontSize: 16,
    fontWeight: "600",
  },

  header: {
    alignItems: "center",
    marginTop: 35,
    marginBottom: 35,
  },

  logoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.cream,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  logoText: {
    color: COLORS.brown,
    fontSize: 25,
    fontWeight: "bold",
  },

  title: {
    color: COLORS.brown,
    fontSize: 29,
    fontWeight: "bold",
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 9,
    textAlign: "center",
  },

  form: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 22,
    elevation: 3,
  },

  label: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 9,
    marginTop: 14,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: "#E8DED3",
    borderRadius: 12,
    paddingHorizontal: 14,
    color: COLORS.text,
    fontSize: 14,
    backgroundColor: COLORS.white,
  },

  passwordContainer: {
    height: 52,
    borderWidth: 1,
    borderColor: "#E8DED3",
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },

  passwordInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
  },

  showText: {
    color: COLORS.orange,
    fontWeight: "600",
    paddingLeft: 8,
  },

  forgotButton: {
    alignSelf: "flex-end",
    marginTop: 15,
    marginBottom: 20,
  },

  forgotText: {
    color: COLORS.orange,
    fontWeight: "600",
    fontSize: 13,
  },

  mainButton: {
    height: 53,
    backgroundColor: COLORS.brown,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
  },

  disabledButton: {
    opacity: 0.6,
  },

  mainButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 13,
  },

  linkText: {
    color: COLORS.orange,
    fontSize: 13,
    fontWeight: "bold",
  },

  cancelButton: {
    alignItems: "center",
    padding: 15,
    marginTop: 8,
  },

  cancelText: {
    color: COLORS.brown,
    fontWeight: "600",
  },

  bottomText: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 30,
  },
});
