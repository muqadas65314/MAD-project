import { router } from "expo-router";
import { useState } from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import Animated, {
  Easing,
  SlideInDown,
  SlideInUp,
} from "react-native-reanimated";

import { FloatingBubbles, TypingText } from "../animations";

const COLORS = {
  background: "#E8D8CE",
  dark: "#382A28",
  brown: "#60433D",
  accent: "#916B60",
  cream: "#F7F0EA",
  white: "#FFFDF9",
};

const FOOD_BUBBLES = [
  { image: require("../../assets/images/homeIcons/pizza.jpeg"), size: 78, left: "6%", top: "20%", amplitude: 16, duration: 3000, delay: 0, depth: 22 },
  { image: require("../../assets/images/homeIcons/fastfood.jpg"), size: 64, right: "8%", top: "17%", amplitude: 12, duration: 3400, delay: 300, depth: 16 },
  { image: require("../../assets/images/homeIcons/biryani.jpg"), size: 58, left: "10%", top: "62%", amplitude: 14, duration: 3700, delay: 600, depth: 26 },
  { image: require("../../assets/images/homeIcons/desserts.jpg"), size: 72, right: "6%", top: "58%", amplitude: 18, duration: 3100, delay: 900, depth: 20 },
  { image: require("../../assets/images/homeIcons/drinks.jpeg"), size: 50, left: "42%", top: "10%", amplitude: 10, duration: 2800, delay: 1200, depth: 12 },
] as const;

const DESCRIPTION =
  "Discover delicious food, explore your favorite places and enjoy a better food experience with Gulberg Foodiz.";

export default function SplashScreen() {
  const [headingDone, setHeadingDone] = useState(false);

  return (
    <View style={styles.container}>
      {/* IMAGE + BRAND + SIGN IN/SIGN UP: TOP TO BOTTOM */}
      <Animated.View
        entering={SlideInUp.duration(1400).easing(Easing.out(Easing.cubic))}
        style={styles.imageSection}
      >
        <ImageBackground
          source={require("../../assets/images/image/splash-screen.jpeg")}
          style={styles.backgroundImage}
          imageStyle={styles.imageStyle}
          resizeMode="cover"
        >
          <View style={styles.topButtons}>
            <TouchableOpacity
              onPress={() => router.push({ pathname: "/sign-in", params: { next: "home" } } as any)}
              style={styles.topButton}
            >
              <Text style={styles.topButtonText}>Sign In</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/sign-up" as any)}
              style={styles.topButton}
            >
              <Text style={styles.topButtonText}>Sign Up</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.brandContainer}>
            <View style={styles.brandBox}>
              <Text style={styles.brandTitle}>GULBERG FOODIZ</Text>
              <Text style={styles.brandTagline}>DISCOVER. TASTE. ENJOY.</Text>
            </View>
          </View>

          {/* anti-gravity floating food (tilt the phone and it moves) */}
          <FloatingBubbles bubbles={FOOD_BUBBLES as any} />
        </ImageBackground>
      </Animated.View>

      {/* HEADING: STATIC */}
      <View style={styles.bottomSection}>
        <View style={styles.headingContainer}>
          <TypingText
            text="Order up your favorites!"
            style={styles.heading}
            speed={65}
            delay={500}
            onDone={() => setHeadingDone(true)}
          />

          <View style={styles.descriptionBox}>
            {/* invisible copy keeps the final height so nothing jumps while typing */}
            <Text style={[styles.description, styles.hidden]}>{DESCRIPTION}</Text>
            <View style={StyleSheet.absoluteFill}>
              {headingDone ? (
                <TypingText
                  text={DESCRIPTION}
                  style={styles.description}
                  speed={22}
                  delay={150}
                />
              ) : null}
            </View>
          </View>
        </View>

        {/* GET STARTED: BOTTOM TO TOP */}
        <Animated.View
          entering={SlideInDown.duration(1400)
            .delay(250)
            .easing(Easing.out(Easing.cubic))}
          style={styles.buttonWrapper}
        >
          <TouchableOpacity
            style={styles.getStartedButton}
            activeOpacity={0.85}
            onPress={() => router.replace("/home")}
          >
            <Text style={styles.getStartedText}>Get Started</Text>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.footer}>GOOD FOOD. GREAT FINDS.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    overflow: "hidden",
  },

  imageSection: {
    height: "59%",
    width: "100%",
    overflow: "hidden",
    borderBottomLeftRadius: 65,
    borderBottomRightRadius: 65,
  },

  backgroundImage: {
    flex: 1,
    width: "100%",
    justifyContent: "space-between",
  },

  imageStyle: {
    borderBottomLeftRadius: 65,
    borderBottomRightRadius: 65,
  },

  topButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 48,
    gap: 12,
  },

  topButton: {
    backgroundColor: "rgba(255,253,249,0.88)",
    paddingVertical: 9,
    paddingHorizontal: 17,
    borderRadius: 22,
  },

  topButtonText: {
    color: COLORS.dark,
    fontSize: 12,
    fontWeight: "600",
  },

  brandContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 45,
  },

  brandBox: {
    backgroundColor: "rgba(56,42,40,0.72)",
    paddingVertical: 20,
    paddingHorizontal: 25,
    borderRadius: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,253,249,0.5)",
  },

  brandTitle: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: 2,
    textAlign: "center",
  },

  brandTagline: {
    color: COLORS.cream,
    fontSize: 11,
    letterSpacing: 3,
    marginTop: 9,
    fontWeight: "600",
  },

  bottomSection: {
    flex: 1,
    paddingHorizontal: 27,
    paddingTop: 25,
    paddingBottom: 20,
    alignItems: "center",
    justifyContent: "space-between",
  },

  headingContainer: {
    width: "100%",
    alignItems: "center",
    marginTop: 4,
  },

  heading: {
    color: COLORS.dark,
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
  },

  descriptionBox: {
    marginTop: 12,
    paddingHorizontal: 5,
    width: "100%",
  },

  hidden: {
    opacity: 0,
  },

  description: {
    color: COLORS.brown,
    fontSize: 14,
    lineHeight: 23,
    textAlign: "center",
  },

  buttonWrapper: {
    width: "100%",
  },

  getStartedButton: {
    width: "100%",
    height: 55,
    backgroundColor: COLORS.brown,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    elevation: 4,
  },

  getStartedText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
  },

  arrow: {
    color: COLORS.white,
    fontSize: 23,
    position: "absolute",
    right: 22,
  },

  footer: {
    color: COLORS.accent,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
});
