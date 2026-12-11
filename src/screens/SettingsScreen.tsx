import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { FadeFromTop, PressScale } from "../animations";
import { Screen } from "../components/Screen";
import { goBackSafe, ScreenHeader } from "../components/ScreenHeader";
import { COLORS } from "../constants/colors";
import { useAuth } from "../context/auth-context";
import { changePasswordWithCurrent } from "../database/users";

type Panel = null | "profile" | "password" | "delete";

export default function SettingsScreen() {
  const { user, updateProfile, signOut, removeAccount } = useAuth();

  const [panel, setPanel] = useState<Panel>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");

  const close = () => {
    setPanel(null);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setDeletePassword("");
  };

  const openProfile = () => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone);
    setPanel("profile");
  };

  const saveProfile = async () => {
    const digits = phone.replace(/\D/g, "");
    if (name.trim().length < 2) return Alert.alert("Invalid Name", "Please enter your full name.");
    if (digits.length < 10 || digits.length > 15) {
      return Alert.alert("Invalid Phone", "Please enter a valid phone number.");
    }
    try {
      setBusy(true);
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      close();
      Alert.alert("Profile Updated", "Your information has been saved.");
    } catch (error) {
      Alert.alert("Update Failed", error instanceof Error ? error.message : "Try again.");
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async () => {
    if (!user) return;
    if (!currentPassword || !newPassword || !confirmPassword) {
      return Alert.alert("Missing Information", "Please fill in all password fields.");
    }
    if (newPassword.length < 8) {
      return Alert.alert("Weak Password", "New password must contain at least 8 characters.");
    }
    if (newPassword !== confirmPassword) {
      return Alert.alert("Password Mismatch", "Both new passwords must match.");
    }
    try {
      setBusy(true);
      await changePasswordWithCurrent(user.email, currentPassword, newPassword);
      close();
      Alert.alert("Password Changed", "Your password has been updated.");
    } catch (error) {
      Alert.alert("Could Not Change Password", error instanceof Error ? error.message : "Try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "You will be signed out of this device. Your account is not deleted, you can sign in again anytime.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            await signOut();
            goBackSafe();
          },
        },
      ],
    );
  };

  const confirmDelete = async () => {
    if (!deletePassword) return Alert.alert("Password Required", "Enter your password to confirm.");
    try {
      setBusy(true);
      await removeAccount(deletePassword);
      close();
      Alert.alert("Account Deleted", "Your account has been permanently deleted.", [
        { text: "OK", onPress: goBackSafe },
      ]);
    } catch (error) {
      Alert.alert("Could Not Delete", error instanceof Error ? error.message : "Try again.");
    } finally {
      setBusy(false);
    }
  };

  const Row = ({
    icon,
    title,
    subtitle,
    onPress,
    danger,
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress: () => void;
    danger?: boolean;
  }) => (
    <PressScale scaleTo={0.98} style={styles.row} onPress={onPress}>
      <View style={[styles.rowIcon, danger && { backgroundColor: "#F8DEDA" }]}>
        <Text style={{ fontSize: 18 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, danger && { color: COLORS.danger }]}>{title}</Text>
        {subtitle ? <Text style={styles.rowSub}>{subtitle}</Text> : null}
      </View>
      <Text style={styles.chevron}>›</Text>
    </PressScale>
  );

  const field = (
    label: string,
    value: string,
    onChange: (t: string) => void,
    options: { secure?: boolean; keyboard?: "default" | "phone-pad" } = {},
  ) => (
    <View style={{ marginTop: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        secureTextEntry={options.secure}
        keyboardType={options.keyboard ?? "default"}
        autoCapitalize={options.secure ? "none" : "words"}
        placeholderTextColor="#A99A90"
      />
    </View>
  );

  return (
    <Screen>
      <ScreenHeader title="Settings" subtitle={user ? user.email : "Not signed in"} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {user ? (
          <>
            <FadeFromTop index={0}>
              <Text style={styles.section}>Account</Text>
              <Row icon="✎" title="Edit profile" subtitle="Change your name and phone number" onPress={openProfile} />
              <Row icon="🔒" title="Change password" subtitle="Needs your current password" onPress={() => setPanel("password")} />
            </FadeFromTop>

            <FadeFromTop index={1}>
              <Text style={styles.section}>Session</Text>
              <Row
                icon="⇥"
                title="Logout"
                subtitle="Sign out on this phone. Your account stays saved."
                onPress={handleLogout}
              />
            </FadeFromTop>

            <FadeFromTop index={2}>
              <Text style={styles.section}>Danger zone</Text>
              <Row
                icon="🗑"
                danger
                title="Delete account"
                subtitle="Permanently removes your account and saved data"
                onPress={() => setPanel("delete")}
              />
            </FadeFromTop>
          </>
        ) : (
          <FadeFromTop style={styles.guest}>
            <Text style={{ fontSize: 44 }}>👤</Text>
            <Text style={styles.guestTitle}>You are not signed in</Text>
            <Text style={styles.guestText}>
              Sign in to manage your profile, or create a new account if you do not have one.
            </Text>

            <PressScale
              style={styles.primary}
              onPress={() =>
                router.push({ pathname: "/sign-in", params: { next: "profile" } } as any)
              }
            >
              <Text style={styles.primaryText}>Sign In</Text>
            </PressScale>

            <PressScale style={styles.secondary} onPress={() => router.push("/sign-up" as any)}>
              <Text style={styles.secondaryText}>Create New Account</Text>
            </PressScale>
          </FadeFromTop>
        )}
      </ScrollView>

      <Modal visible={panel !== null} transparent animationType="slide" onRequestClose={close}>
        <KeyboardAvoidingView
          style={styles.backdrop}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.sheet}>
            {panel === "profile" && (
              <>
                <Text style={styles.sheetTitle}>Edit profile</Text>
                {field("Full name", name, setName)}
                {field("Phone number", phone, setPhone, { keyboard: "phone-pad" })}
                <Text style={styles.hint}>Your email ({user?.email}) cannot be changed.</Text>
                <View style={styles.sheetButtons}>
                  <TouchableOpacity style={styles.cancel} onPress={close}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.save} onPress={saveProfile} disabled={busy}>
                    <Text style={styles.saveText}>{busy ? "Saving..." : "Save"}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {panel === "password" && (
              <>
                <Text style={styles.sheetTitle}>Change password</Text>
                {field("Current password", currentPassword, setCurrentPassword, { secure: true })}
                {field("New password (min 8 characters)", newPassword, setNewPassword, { secure: true })}
                {field("Confirm new password", confirmPassword, setConfirmPassword, { secure: true })}
                <View style={styles.sheetButtons}>
                  <TouchableOpacity style={styles.cancel} onPress={close}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.save} onPress={savePassword} disabled={busy}>
                    <Text style={styles.saveText}>{busy ? "Saving..." : "Update"}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {panel === "delete" && (
              <>
                <Text style={[styles.sheetTitle, { color: COLORS.danger }]}>Delete account</Text>
                <Text style={styles.warning}>
                  This permanently deletes your account, profile photo and saved favourites. It
                  cannot be undone. You can create a new account later.
                </Text>
                {field("Enter your password to confirm", deletePassword, setDeletePassword, { secure: true })}
                <View style={styles.sheetButtons}>
                  <TouchableOpacity style={styles.cancel} onPress={close}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.save, { backgroundColor: COLORS.danger }]}
                    onPress={confirmDelete}
                    disabled={busy}
                  >
                    <Text style={styles.saveText}>{busy ? "Deleting..." : "Delete forever"}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingBottom: 60 },
  section: { fontSize: 13, fontWeight: "800", color: COLORS.muted, marginTop: 20, marginBottom: 10, letterSpacing: 0.5 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
  },
  rowIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.cream, alignItems: "center", justifyContent: "center" },
  rowTitle: { fontSize: 15, fontWeight: "800", color: COLORS.brown },
  rowSub: { fontSize: 11, color: COLORS.muted, marginTop: 3, lineHeight: 15 },
  chevron: { fontSize: 26, color: COLORS.muted },
  guest: { alignItems: "center", paddingTop: 50 },
  guestTitle: { fontSize: 19, fontWeight: "800", color: COLORS.brown, marginTop: 10 },
  guestText: { color: COLORS.muted, textAlign: "center", marginTop: 8, lineHeight: 20, paddingHorizontal: 20 },
  primary: { backgroundColor: COLORS.brown, width: "100%", height: 54, borderRadius: 16, alignItems: "center", justifyContent: "center", marginTop: 26 },
  primaryText: { color: COLORS.white, fontWeight: "800", fontSize: 15 },
  secondary: { backgroundColor: COLORS.cream, width: "100%", height: 54, borderRadius: 16, alignItems: "center", justifyContent: "center", marginTop: 12 },
  secondaryText: { color: COLORS.brown, fontWeight: "800", fontSize: 15 },
  backdrop: { flex: 1, backgroundColor: "rgba(56,42,40,0.45)", justifyContent: "flex-end" },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22, paddingBottom: 30 },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: COLORS.brown },
  label: { fontSize: 12, fontWeight: "700", color: COLORS.muted, marginBottom: 6 },
  input: { height: 48, borderRadius: 13, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.background, paddingHorizontal: 14, color: COLORS.brown },
  hint: { fontSize: 11, color: COLORS.muted, marginTop: 10 },
  warning: { fontSize: 13, color: COLORS.text, lineHeight: 20, marginTop: 10 },
  sheetButtons: { flexDirection: "row", gap: 12, marginTop: 22 },
  cancel: { flex: 1, height: 50, borderRadius: 14, backgroundColor: COLORS.cream, alignItems: "center", justifyContent: "center" },
  cancelText: { color: COLORS.brown, fontWeight: "800" },
  save: { flex: 1, height: 50, borderRadius: 14, backgroundColor: COLORS.brown, alignItems: "center", justifyContent: "center" },
  saveText: { color: COLORS.white, fontWeight: "800" },
});
