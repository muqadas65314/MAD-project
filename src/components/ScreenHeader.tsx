import { router } from "expo-router";
import { ReactNode } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { COLORS } from "../constants/colors";

type Props = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  /** Defaults to router.back(); falls back to /home when there is nothing to go back to */
  onBack?: () => void;
};

export function goBackSafe() {
  if (router.canGoBack()) router.back();
  else router.replace("/home");
}

export function ScreenHeader({ title, subtitle, right, onBack }: Props) {
  return (
    <View style={styles.row}>
      <TouchableOpacity
        style={styles.back}
        onPress={onBack ?? goBackSafe}
        activeOpacity={0.7}
        hitSlop={8}
      >
        <Text style={styles.backText}>‹</Text>
      </TouchableOpacity>

      <View style={styles.titles}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.right}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 12,
    gap: 12,
  },
  back: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  backText: {
    fontSize: 30,
    lineHeight: 34,
    color: COLORS.brown,
    marginTop: -2,
  },
  titles: { flex: 1 },
  title: { fontSize: 21, fontWeight: "800", color: COLORS.brown },
  subtitle: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  right: { minWidth: 42, alignItems: "flex-end" },
});
