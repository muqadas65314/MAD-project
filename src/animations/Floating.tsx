import { ReactNode, useEffect } from "react";
import { StyleProp, ViewStyle } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

/** Gentle anti-gravity bob: the child slowly floats up and down and sways. */
export function Floating({
  children,
  style,
  amplitude = 4,
  duration = 2600,
  delay = 0,
  sway = 3,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  amplitude?: number;
  duration?: number;
  delay?: number;
  sway?: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [progress, delay, duration]);

  const animated = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [-amplitude, amplitude]) },
      { rotateZ: `${interpolate(progress.value, [0, 1], [-sway, sway])}deg` },
    ],
  }));

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
