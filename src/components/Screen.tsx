import { ReactNode } from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS } from "../constants/colors";

/**
 * Screen wrapper that keeps content BELOW the status bar (the notification bar
 * stays visible) and lets sticky headers stick right under it.
 */
export function Screen({
  children,
  style,
  background = COLORS.background,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  background?: string;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[{ flex: 1, backgroundColor: background }, style]}>
      <View style={{ height: insets.top, backgroundColor: background }} />
      {children}
    </View>
  );
}
