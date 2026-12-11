import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";

import { Screen } from "../components/Screen";
import { FadeFromTop } from "../animations";
import { useAuth } from "../context/auth-context";

const COLORS = {
  brown: "#75452F",
  orange: "#C66B35",
  cream: "#F5E9D8",
  white: "#FFFDF9",
  background: "#F8F5EF",
  text: "#3D3029",
  muted: "#8E7B70",
  border: "#EADFD4",
};

export default function ProfileScreen() {
  const { user, loading, updateProfile, signOut } = useAuth();

  const [menuVisible, setMenuVisible] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [saving, setSaving] = useState(false);

  const drawerAnimation = useRef(new Animated.Value(280)).current;
  const overlayAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (menuVisible) {
      Animated.parallel([
        Animated.timing(drawerAnimation, {
          toValue: 0,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnimation, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      drawerAnimation.setValue(280);
      overlayAnimation.setValue(0);
    }
  }, [menuVisible, drawerAnimation, overlayAnimation]);

  const openEditProfile = () => {
    if (!user) {
      Alert.alert("Sign In Required", "Please sign in to edit your profile.");
      return;
    }

    setEditName(user.name);
    setEditPhone(user.phone);
    setEditVisible(true);
    setMenuVisible(false);
  };

  const saveProfile = async () => {
    if (!editName.trim() || !editPhone.trim()) {
      Alert.alert(
        "Missing Information",
        "Please enter your name and phone number.",
      );
      return;
    }

    const digits = editPhone.replace(/\D/g, "");

    if (digits.length < 10 || digits.length > 15) {
      Alert.alert("Invalid Phone", "Please enter a valid phone number.");
      return;
    }

    try {
      setSaving(true);
      await updateProfile({
        name: editName.trim(),
        phone: editPhone.trim(),
      });

      setEditVisible(false);
      Alert.alert(
        "Profile Updated",
        "Your profile information has been saved.",
      );
    } catch (error) {
      Alert.alert(
        "Update Failed",
        error instanceof Error ? error.message : "Unable to update profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  const selectProfilePhoto = async () => {
    if (!user) {
      Alert.alert("Sign In Required", "Please sign in first.");
      return;
    }

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to select your profile picture.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets[0]) return;

      if (!FileSystem.documentDirectory) {
        throw new Error("App storage is not available.");
      }

      const selectedImage = result.assets[0];
      const extension =
        selectedImage.uri.split(".").pop()?.split("?")[0] || "jpg";
      // unique file name so the new picture shows immediately (no cached old one)
      const destination =
        FileSystem.documentDirectory +
        `profile-${user.id}-${Date.now()}.${extension}`;

      await FileSystem.copyAsync({
        from: selectedImage.uri,
        to: destination,
      });

      if (user.avatarUri) {
        await FileSystem.deleteAsync(user.avatarUri, { idempotent: true }).catch(
          () => undefined,
        );
      }

      await updateProfile({ avatarUri: destination });

      Alert.alert("Photo Updated", "Your profile picture has been saved.");
    } catch (error) {
      Alert.alert(
        "Photo Error",
        error instanceof Error ? error.message : "Unable to select photo.",
      );
    }
  };

  const handleLogout = () => {
    setMenuVisible(false);

    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch {
            Alert.alert("Error", "Unable to logout. Please try again.");
          }
        },
      },
    ]);
  };

  const handleMenuNavigation = (item: string) => {
    setMenuVisible(false);

    if (item === "My Favourites") {
      router.navigate("/favorites");
    } else if (item === "My Location") {
      router.push("/location");
    } else if (item === "Settings") {
      router.push("/settings" as any);
    } else if (item === "Logout") {
      handleLogout();
    }
  };

  const menuItems = [
    { title: "My Favourites", icon: "♡" },
    { title: "My Location", icon: "⌖" },
    { title: "Settings", icon: "⚙" },
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading Profile...</Text>
      </View>
    );
  }

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <FadeFromTop>
        <View style={styles.topBar}>
          <Text style={styles.title}>My Profile</Text>

          <TouchableOpacity
            style={styles.moreButton}
            onPress={() => setMenuVisible(true)}
          >
            <Text style={styles.moreIcon}>•••</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            {user?.avatarUri ? (
              <Image
                source={{ uri: user.avatarUri }}
                style={styles.avatarImage}
              />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>👤</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.cameraButton}
              onPress={selectProfilePhoto}
            >
              <Text style={styles.cameraIcon}>📷</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.name}>
            {user ? user.name : "Welcome, Food Lover!"}
          </Text>

          <Text style={styles.subtitle}>
            {user
              ? "Welcome to your GulbergFoodiz profile."
              : "Sign in to manage your account."}
          </Text>

          {user ? (
            <TouchableOpacity
              style={styles.editButton}
              onPress={openEditProfile}
            >
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() =>
                router.push({ pathname: "/sign-in", params: { next: "profile" } } as any)
              }
            >
              <Text style={styles.editButtonText}>Sign In</Text>
            </TouchableOpacity>
          )}

          {!user && (
            <TouchableOpacity
              style={styles.createLink}
              onPress={() => router.push("/sign-up" as any)}
            >
              <Text style={styles.createLinkText}>
                New here? <Text style={{ fontWeight: "800" }}>Create an account</Text>
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.sectionTitle}>Personal Information</Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>✉</Text>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email Address</Text>
              <Text style={styles.infoValue}>
                {user?.email || "Not signed in"}
              </Text>
            </View>
          </View>

          <View style={styles.infoDivider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>☎</Text>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phone Number</Text>
              <Text style={styles.infoValue}>{user?.phone || "Not added"}</Text>
            </View>
          </View>

          <View style={styles.infoDivider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>♙</Text>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Full Name</Text>
              <Text style={styles.infoValue}>{user?.name || "Guest"}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Account Options</Text>

        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.title}
            style={styles.option}
            onPress={() => handleMenuNavigation(item.title)}
          >
            <View style={styles.optionLeft}>
              <Text style={styles.optionIcon}>{item.icon}</Text>
              <Text style={styles.optionText}>{item.title}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}

        {user && (
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.bottomText}>
          GulbergFoodiz • Good Food, Good Mood
        </Text>
        </FadeFromTop>
      </ScrollView>

      {/* Animated drawer */}
      {menuVisible && (
        <View style={styles.drawerLayer}>
          <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
            <Animated.View
              style={[styles.drawerOverlay, { opacity: overlayAnimation }]}
            />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.drawer,
              { transform: [{ translateX: drawerAnimation }] },
            ]}
          >
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>More Options</Text>
              <TouchableOpacity onPress={() => setMenuVisible(false)}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.drawerUser}>
              <View style={styles.drawerAvatar}>
                {user?.avatarUri ? (
                  <Image source={{ uri: user.avatarUri }} style={styles.drawerAvatarImage} />
                ) : (
                  <Text style={styles.drawerAvatarText}>👤</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.drawerName}>
                  {user?.name || "Guest User"}
                </Text>
                <Text style={styles.drawerEmail}>
                  {user?.email || "Sign in to your account"}
                </Text>
              </View>
            </View>

            <View style={styles.drawerDivider} />

            {menuItems.map((item) => (
              <TouchableOpacity
                key={item.title}
                style={styles.drawerItem}
                onPress={() => handleMenuNavigation(item.title)}
              >
                <Text style={styles.drawerItemIcon}>{item.icon}</Text>
                <Text style={styles.drawerItemText}>{item.title}</Text>
                <Text style={styles.drawerArrow}>›</Text>
              </TouchableOpacity>
            ))}

            <View style={styles.drawerDivider} />

            {user ? (
              <TouchableOpacity style={styles.drawerItem} onPress={handleLogout}>
                <Text style={styles.drawerItemIcon}>⇥</Text>
                <Text style={[styles.drawerItemText, { color: "#B64B3C" }]}>
                  Logout
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => {
                  setMenuVisible(false);
                  router.push({ pathname: "/sign-in", params: { next: "profile" } } as any);
                }}
              >
                <Text style={styles.drawerItemIcon}>⇤</Text>
                <Text style={styles.drawerItemText}>Sign In</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        </View>
      )}

      {/* Edit profile modal */}
      <Modal
        visible={editVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackground}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.editModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setEditVisible(false)}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={editName}
              onChangeText={setEditName}
              placeholder="Enter your name"
              placeholderTextColor={COLORS.muted}
            />

            <Text style={styles.inputLabel}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={editPhone}
              onChangeText={setEditPhone}
              placeholder="Enter your phone number"
              placeholderTextColor={COLORS.muted}
              keyboardType="phone-pad"
            />

            <Text style={styles.emailNote}>
              Email address cannot be changed here.
            </Text>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveProfile}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>
                {saving ? "Saving..." : "Save Changes"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 22,
    paddingTop: 12,
    paddingBottom: 120,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  loadingText: {
    color: COLORS.brown,
    fontSize: 16,
    fontWeight: "600",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.brown,
  },
  moreButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.cream,
    justifyContent: "center",
    alignItems: "center",
  },
  moreIcon: {
    color: COLORS.brown,
    fontSize: 19,
    fontWeight: "bold",
    letterSpacing: 2,
    marginTop: -8,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    alignItems: "center",
    padding: 22,
    marginTop: 25,
    elevation: 2,
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: COLORS.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 46,
  },
  avatarImage: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: COLORS.cream,
  },
  cameraButton: {
    position: "absolute",
    right: -2,
    bottom: 1,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.orange,
    borderWidth: 3,
    borderColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraIcon: {
    fontSize: 15,
  },
  name: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.brown,
    marginTop: 16,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
  },
  editButton: {
    backgroundColor: COLORS.brown,
    paddingHorizontal: 28,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 17,
  },
  editButtonText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: 13,
  },
  sectionTitle: {
    color: COLORS.brown,
    fontSize: 17,
    fontWeight: "800",
    marginTop: 27,
    marginBottom: 13,
  },
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    paddingHorizontal: 17,
    paddingVertical: 5,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
  },
  infoIcon: {
    color: COLORS.orange,
    fontSize: 22,
    width: 38,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    color: COLORS.muted,
    fontSize: 12,
  },
  infoValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 4,
  },
  infoDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 17,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    marginBottom: 11,
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionIcon: {
    width: 34,
    color: COLORS.orange,
    fontSize: 21,
  },
  optionText: {
    color: COLORS.brown,
    fontWeight: "700",
    fontSize: 14,
  },
  arrow: {
    color: COLORS.orange,
    fontSize: 25,
  },
  logoutButton: {
    backgroundColor: "#F8E9E5",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },
  logoutText: {
    color: "#B64B3C",
    fontWeight: "800",
  },
  bottomText: {
    color: COLORS.muted,
    textAlign: "center",
    fontSize: 11,
    marginTop: 27,
  },
  drawerLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
    flexDirection: "row",
  },

  drawerOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(35, 25, 20, 0.48)",
  },
  drawer: {
    width: 285,
    maxWidth: "85%",
    height: "100%",
    backgroundColor: COLORS.white,
    marginLeft: "auto",
    paddingTop: 60,
    paddingHorizontal: 19,
    elevation: 12,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  drawerTitle: {
    color: COLORS.brown,
    fontSize: 21,
    fontWeight: "800",
  },
  closeIcon: {
    color: COLORS.brown,
    fontSize: 21,
    padding: 5,
  },
  drawerUser: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 22,
  },
  drawerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.cream,
    justifyContent: "center",
    alignItems: "center",
  },
  drawerAvatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  createLink: {
    marginTop: 14,
    padding: 6,
  },
  createLinkText: {
    color: COLORS.brown,
    fontSize: 13,
  },
  drawerAvatarText: {
    fontSize: 23,
  },
  drawerName: {
    color: COLORS.brown,
    fontWeight: "800",
    fontSize: 15,
  },
  drawerEmail: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  drawerDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
  },
  drawerItemIcon: {
    width: 38,
    fontSize: 21,
    color: COLORS.orange,
  },
  drawerItemText: {
    flex: 1,
    color: COLORS.brown,
    fontSize: 14,
    fontWeight: "700",
  },
  drawerArrow: {
    color: COLORS.orange,
    fontSize: 23,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(35, 25, 20, 0.5)",
    justifyContent: "center",
    padding: 22,
  },
  editModal: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 22,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  modalTitle: {
    color: COLORS.brown,
    fontSize: 22,
    fontWeight: "800",
  },
  inputLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 13,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  emailNote: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 12,
  },
  saveButton: {
    backgroundColor: COLORS.brown,
    height: 51,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },
  saveButtonText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 15,
  },
});
