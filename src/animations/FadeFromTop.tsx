import { ReactNode } from "react";
import { StyleProp, ViewStyle } from "react-native";
import Animated, { Easing, FadeInUp } from "react-native-reanimated";

type Props = {
  children: ReactNode;
  /** Items appear one after another: index * step ms */
  index?: number;
  step?: number;
  delay?: number;
  duration?: number;
  /** How far above its final place the item starts */
  distance?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Starts hidden, then fades in while moving from the TOP downwards.
 * (In Reanimated, FadeInUp = comes in from above, moving down.)
 */
export function FadeFromTop({
  children,
  index = 0,
  step = 90,
  delay = 0,
  duration = 650,
  distance = 45,
  style,
}: Props) {
  return (
    <Animated.View
      style={style}
      entering={FadeInUp.delay(delay + Math.min(index, 8) * step)
        .duration(duration)
        .easing(Easing.out(Easing.cubic))
        .withInitialValues({
          opacity: 0,
          transform: [{ translateY: -distance }],
        })}
    >
      {children}
    </Animated.View>
  );
}
