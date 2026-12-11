import { router } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";

import { Card3D, PressScale } from "../animations";
import { COLORS } from "../constants/colors";
import { useAppData } from "../context/app-data-context";
import { getRestaurant } from "../database/restaurants";
import { Food } from "../database/types";
import { formatPrice } from "../utils/restaurant-helpers";
import { HeartButton } from "./HeartButton";
import { RatingBadge } from "./RatingBadge";

type Props = {
  food: Food;
  /** Category label to show under the name (defaults to the dish's first category) */
  categoryLabel?: string;
  /** Hide the "Go to restaurant" button (not needed on the restaurant's own page) */
  hideGoButton?: boolean;
};

export function FoodCard({ food, categoryLabel, hideGoButton }: Props) {
  const { foodFavourites, toggleFoodFavourite } = useAppData();
  const restaurant = getRestaurant(food.restaurantId);
  const isFavourite = foodFavourites.includes(food.id);

  return (
    <Card3D style={styles.card}>
      <View style={styles.imageBox}>
        {food.image ? (
          <Image source={food.image} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Text style={{ fontSize: 38 }}>🍽️</Text>
          </View>
        )}

        <HeartButton
          active={isFavourite}
          onPress={() => toggleFoodFavourite(food.id)}
          style={styles.heart}
        />
      </View>

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {food.name}
        </Text>
        <Text style={styles.category} numberOfLines={1}>
          {categoryLabel ?? food.categories[0]}
        </Text>
        <Text style={styles.restaurant} numberOfLines={1}>
          🍴 {restaurant?.name ?? "Restaurant"}
        </Text>

        <View style={styles.priceRow}>
          <Text style={[styles.price, food.price === null && styles.priceMissing]}>
            {formatPrice(food.price)}
          </Text>
          <RatingBadge rating={food.rating} size={11} />
        </View>

        {!hideGoButton && restaurant ? (
          <PressScale
            style={styles.goButton}
            onPress={() => router.push(`/restaurant/${restaurant.id}` as any)}
          >
            <Text style={styles.goText}>Go to restaurant</Text>
          </PressScale>
        ) : null}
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
  imageBox: { height: 120, backgroundColor: COLORS.cream },
  image: { width: "100%", height: "100%" },
  placeholder: { alignItems: "center", justifyContent: "center" },
  heart: { position: "absolute", right: 8, top: 8 },
  body: { padding: 10 },
  name: { fontSize: 13, fontWeight: "800", color: COLORS.brown, minHeight: 34 },
  category: { fontSize: 10, color: COLORS.orange, fontWeight: "700", marginTop: 2 },
  restaurant: { fontSize: 11, color: COLORS.muted, marginTop: 5 },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },
  price: { fontSize: 13, fontWeight: "800", color: COLORS.brown },
  priceMissing: { fontSize: 11, color: COLORS.muted, fontWeight: "700" },
  goButton: {
    marginTop: 10,
    backgroundColor: COLORS.brown,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: "center",
  },
  goText: { color: COLORS.white, fontSize: 11, fontWeight: "700" },
});
