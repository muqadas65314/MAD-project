import { useEffect } from "react";
import { Image, ImageSourcePropType, StyleSheet, View } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { subscribeTilt } from "./optional";

export type Bubble = {
  image: ImageSourcePropType;
  size: number;
  /** position in % of the container */
  left?: `${number}%`;
  right?: `${number}%`;
  top: `${number}%`;
  /** how far it floats (px) */
  amplitude?: number;
  /** ms for one float cycle */
  duration?: number;
  delay?: number;
  /** parallax depth: bigger = moves more when the phone is tilted */
  depth?: number;
};

function FloatingItem({
  bubble,
  tiltX,
  tiltY,
}: {
  bubble: Bubble;
  tiltX: SharedValue<number>;
  tiltY: SharedValue<number>;
}) {
  const progress = useSharedValue(0);
  const appear = useSharedValue(0);
  const { amplitude = 14, duration = 3200, delay = 0, depth = 18 } = bubble;

  useEffect(() => {
    appear.value = withDelay(delay + 400, withSpring(1, { damping: 9, stiffness: 90 }));
    progress.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [appear, progress, delay, duration]);

  const animated = useAnimatedStyle(() => ({
    opacity: appear.value,
    transform: [
      { perspective: 600 },
      { translateX: tiltX.value * depth },
      { translateY: interpolate(progress.value, [0, 1], [-amplitude, amplitude]) + tiltY.value * depth },
      { rotateZ: `${interpolate(progress.value, [0, 1], [-9, 9])}deg` },
      { rotateY: `${interpolate(progress.value, [0, 1], [-14, 14]) + tiltX.value * 10}deg` },
      { scale: appear.value },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          width: bubble.size,
          height: bubble.size,
          borderRadius: bubble.size / 2,
          left: bubble.left,
          right: bubble.right,
          top: bubble.top,
        },
        animated,
      ]}
    >
      <Image source={bubble.image} style={styles.image} resizeMode="cover" />
    </Animated.View>
  );
}

/**
 * "Anti-gravity" floating food photos. They bob up and down, rotate in 3D and
 * (if expo-sensors is installed) shift when you tilt the phone.
 */
export function FloatingBubbles({ bubbles }: { bubbles: Bubble[] }) {
  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);

  useEffect(
    () =>
      subscribeTilt((x, y) => {
        tiltX.value = withSpring(-x, { damping: 20, stiffness: 80 });
        tiltY.value = withSpring(y, { damping: 20, stiffness: 80 });
      }),
    [tiltX, tiltY],
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {bubbles.map((bubble, index) => (
        <FloatingItem key={index} bubble={bubble} tiltX={tiltX} tiltY={tiltY} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: "absolute",
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "rgba(255,253,249,0.95)",
    backgroundColor: "#F5E9D8",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
  },
  image: { width: "100%", height: "100%" },
});
