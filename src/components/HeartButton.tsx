import { useEffect, useState } from "react";
import { StyleProp, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { haptic } from "../animations/optional";
import { COLORS } from "../constants/colors";

const PARTICLES = 7;

function Particle({ index, size }: { index: number; size: number }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) });
  }, [progress]);

  const angle = (index / PARTICLES) * Math.PI * 2 - Math.PI / 2;
  const distance = size * 0.95;

  const animated = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: Math.cos(angle) * distance * progress.value },
      { translateY: Math.sin(angle) * distance * progress.value },
      { scale: 0.5 + progress.value * 0.5 },
    ],
  }));

  return (
    <Animated.Text style={[styles.particle, { fontSize: size * 0.34 }, animated]}>♥</Animated.Text>
  );
}

type Props = {
  active: boolean;
  onPress: () => void;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Round heart button. Turns red, pops and bursts little hearts when active. */
export function HeartButton({ active, onPress, size = 34, style }: Props) {
  const scale = useSharedValue(1);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    if (active) {
      scale.value = withSequence(
        withSpring(1.4, { damping: 5, stiffness: 420 }),
        withSpring(1, { damping: 8, stiffness: 250 }),
      );
      setBurst((b) => b + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <TouchableOpacity
      onPress={() => {
        active ? haptic.light() : haptic.medium();
        onPress();
      }}
      activeOpacity={0.75}
      hitSlop={8}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: COLORS.white,
          alignItems: "center",
          justifyContent: "center",
          elevation: 3,
        },
        style,
      ]}
    >
      {burst > 0 && active ? (
        <View style={styles.burst} pointerEvents="none" key={burst}>
          {Array.from({ length: PARTICLES }).map((_, i) => (
            <Particle key={i} index={i} size={size} />
          ))}
        </View>
      ) : null}

      <Animated.View style={animated}>
        <Text
          style={{
            fontSize: size * 0.62,
            lineHeight: size * 0.8,
            color: active ? COLORS.heart : COLORS.brown,
          }}
        >
          {active ? "♥" : "♡"}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  burst: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  particle: { position: "absolute", color: COLORS.heart },
});
