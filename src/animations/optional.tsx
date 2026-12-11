import { ReactNode } from "react";
import { StyleProp, View, ViewStyle } from "react-native";

/**
 * Optional libraries. If a package is not installed yet the app still runs
 * (the effect is simply skipped).  Install them with:
 *   npx expo install expo-haptics expo-linear-gradient expo-sensors
 */
let HapticsLib: any = null;
let GradientLib: any = null;
let SensorsLib: any = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  HapticsLib = require("expo-haptics");
} catch {}
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  GradientLib = require("expo-linear-gradient");
} catch {}
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  SensorsLib = require("expo-sensors");
} catch {}

const safe = (fn: () => any) => {
  try {
    const result = fn();
    if (result?.catch) result.catch(() => undefined);
  } catch {
    // ignore
  }
};

/** Small vibration feedback */
export const haptic = {
  light: () => safe(() => HapticsLib?.impactAsync?.(HapticsLib.ImpactFeedbackStyle.Light)),
  medium: () => safe(() => HapticsLib?.impactAsync?.(HapticsLib.ImpactFeedbackStyle.Medium)),
  select: () => safe(() => HapticsLib?.selectionAsync?.()),
  success: () =>
    safe(() => HapticsLib?.notificationAsync?.(HapticsLib.NotificationFeedbackType.Success)),
};

/** LinearGradient that falls back to a flat colour when the package is missing */
export function Gradient({
  colors,
  style,
  start,
  end,
  children,
  pointerEvents,
}: {
  colors: string[];
  style?: StyleProp<ViewStyle>;
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  children?: ReactNode;
  pointerEvents?: "none" | "auto" | "box-none" | "box-only";
}) {
  const Comp = GradientLib?.LinearGradient;
  if (Comp) {
    return (
      <Comp colors={colors} start={start} end={end} style={style} pointerEvents={pointerEvents}>
        {children}
      </Comp>
    );
  }
  return (
    <View
      style={[style, { backgroundColor: colors[colors.length - 1] }]}
      pointerEvents={pointerEvents}
    >
      {children}
    </View>
  );
}

/**
 * Phone tilt (accelerometer). Calls back with x / y in the range about -1..1
 * (tilt left/right, tilt up/down). Returns an unsubscribe function.
 */
export function subscribeTilt(callback: (x: number, y: number) => void) {
  const accelerometer = SensorsLib?.Accelerometer;
  if (!accelerometer) return () => undefined;

  try {
    accelerometer.setUpdateInterval(60);
    const subscription = accelerometer.addListener(({ x, y }: { x: number; y: number }) => {
      callback(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
    });
    return () => subscription?.remove?.();
  } catch {
    return () => undefined;
  }
}
