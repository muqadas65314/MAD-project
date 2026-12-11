import { router } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";

import { Card3D, PressScale } from "../animations";
import { COLORS } from "../constants/colors";
import { useAppData } from "../context/app-data-context";
import { Restaurant } from "../database/types";
import { callNumber } from "../utils/actions";
import { HeartButton } from "./HeartButton";

export function RestaurantCard({ item }: { item: Restaurant }) {
  const { restaurantFavourites, toggleRestaurantFavourite } = useAppData();
  const isFavourite = restaurantFavourites.includes(item.id);

  const openDetails = () => router.push(`/restaurant/${item.id}` as any);

  return (
    <Card3D style={styles.card}>
      <PressScale scaleTo={0.98} onPress={openDetails}>
        <View style={styles.imageBox}>
          {item.image ? (
            <Image source={item.image} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={[styles.image, styles.placeholder]}>
              <Text style={{ fontSize: 40 }}>🍽️</Text>
            </View>
          )}

          <View style={styles.tag}>
            <Text style={styles.tagText} numberOfLines={1}>
              {item.category}
            </Text>
          </View>
        </View>
      </PressScale>

      <HeartButton
        active={isFavourite}
        onPress={() => toggleRestaurantFavourite(item.id)}
        style={styles.heart}
      />

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {item.name}
        </Text>

        <View style={styles.buttons}>
          <PressScale style={[styles.button, styles.callButton]} onPress={() => callNumber(item.phone)}>
            <Text style={styles.callText}>📞 Call</Text>
          </PressScale>

          <PressScale style={[styles.button, styles.detailButton]} onPress={openDetails}>
            <Text style={styles.detailText}>Details</Text>
          </PressScale>
        </View>
      </View>
    </Card3D>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 3,
    shadowColor: COLORS.brown,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  imageBox: { height: 125, backgroundColor: COLORS.cream },
  image: { width: "100%", height: "100%" },
  placeholder: { alignItems: "center", justifyContent: "center" },
  tag: {
    position: "absolute",
    left: 7,
    top: 8,
    maxWidth: "68%",
    backgroundColor: COLORS.white,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  tagText: { fontSize: 9, fontWeight: "700", color: COLORS.brown },
  heart: { position: "absolute", right: 7, top: 7 },
  body: { padding: 10 },
  name: { fontSize: 13, fontWeight: "800", color: COLORS.brown, minHeight: 34 },
  buttons: { flexDirection: "row", gap: 6, marginTop: 8 },
  button: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  callButton: { backgroundColor: "#E4EDE0" },
  callText: { fontSize: 11, fontWeight: "800", color: COLORS.green },
  detailButton: { backgroundColor: COLORS.brown },
  detailText: { fontSize: 11, fontWeight: "800", color: COLORS.white },
});
