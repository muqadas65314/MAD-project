import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";
import { formatRating } from "../utils/restaurant-helpers";

export function RatingBadge({
  rating,
  count,
  size = 12,
}: {
  rating: number | null;
  count?: number | null;
  size?: number;
}) {
  const value = formatRating(rating);

  if (!value) {
    return <Text style={[styles.none, { fontSize: size - 1 }]}>No rating yet</Text>;
  }

  return (
    <View style={styles.row}>
      <Text style={[styles.star, { fontSize: size + 2 }]}>★</Text>
      <Text style={[styles.value, { fontSize: size }]}>{value}</Text>
      {count ? <Text style={[styles.count, { fontSize: size - 1 }]}>({count})</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 3 },
  star: { color: "#E8A21A" },
  value: { color: COLORS.brown, fontWeight: "800" },
  count: { color: COLORS.muted },
  none: { color: COLORS.muted, fontStyle: "italic" },
});
