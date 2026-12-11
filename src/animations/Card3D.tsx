import { ReactNode, useRef } from "react";
import { GestureResponderEvent, StyleProp, View, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Maximum tilt in degrees */
  max?: number;
};

/**
 * 3D tilt card: when you touch it, it leans towards your finger with
 * perspective (like a floating card), then springs back.
 */
export function Card3D({ children, style, max = 9 }: Props) {
  const ref = useRef<any>(null);
  const box = useRef({ x: 0, y: 0, w: 1, h: 1 });

  const rx = useSharedValue(0);
  const ry = useSharedValue(0);
  const scale = useSharedValue(1);

  const tiltTo = (event: GestureResponderEvent) => {
    const { pageX, pageY } = event.nativeEvent;
    const { x, y, w, h } = box.current;
    const nx = Math.max(-1, Math.min(1, (pageX - (x + w / 2)) / (w / 2)));
    const ny = Math.max(-1, Math.min(1, (pageY - (y + h / 2)) / (h / 2)));

    ry.value = withSpring(nx * max, { damping: 14, stiffness: 200 });
    rx.value = withSpring(-ny * max, { damping: 14, stiffness: 200 });
  };

  const release = () => {
    rx.value = withSpring(0, { damping: 10, stiffness: 160 });
    ry.value = withSpring(0, { damping: 10, stiffness: 160 });
    scale.value = withSpring(1, { damping: 10, stiffness: 180 });
  };

  const animated = useAnimatedStyle(() => ({
    transform: [
      { perspective: 700 },
      { rotateX: `${rx.value}deg` },
      { rotateY: `${ry.value}deg` },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View
      style={[style, animated]}
      onTouchStart={(event) => {
        const nativeEvent = event.nativeEvent;
        ref.current?.measureInWindow((x: number, y: number, w: number, h: number) => {
          box.current = { x, y, w: w || 1, h: h || 1 };
          tiltTo({ nativeEvent } as GestureResponderEvent);
        });
        scale.value = withSpring(0.97, { damping: 12, stiffness: 220 });
      }}
      onTouchMove={tiltTo}
      onTouchEnd={release}
      onTouchCancel={release}
    >
      <View ref={ref}>{children}</View>
    </Animated.View>
  );
}
