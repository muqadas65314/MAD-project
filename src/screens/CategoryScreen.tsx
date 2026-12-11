import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { FadeFromTop, PressScale } from "../animations";
import { FilterSheet } from "../components/FilterSheet";
import { FoodCard } from "../components/FoodCard";
import { Screen } from "../components/Screen";
import { ScreenHeader } from "../components/ScreenHeader";
import { COLORS } from "../constants/colors";
import { getFoodsByCategory } from "../database/foods";
import {
  activeFilterCount,
  applyFoodFilters,
  DEFAULT_FILTERS,
  Filters,
} from "../utils/restaurant-helpers";

export default function CategoryScreen() {
  const params = useLocalSearchParams<{ name?: string }>();
  const category = decodeURIComponent(String(params.name ?? ""));

  const [type, setType] = useState<string>("All");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterCount = activeFilterCount(filters);

  const allFoods = useMemo(() => getFoodsByCategory(category), [category]);
  const types = useMemo(() => ["All", ...Array.from(new Set(allFoods.map((f) => f.type)))], [allFoods]);
  const byType = type === "All" ? allFoods : allFoods.filter((f) => f.type === type);
  const visible = useMemo(() => applyFoodFilters(byType, filters), [byType, filters]);
  const gridKey = `${type}-${filters.sort}-${filters.minPrice}-${filters.maxPrice}-${filters.minRating}`;
  const restaurantCount = new Set(visible.map((f) => f.restaurantId)).size;

  return (
    <Screen>
      <ScreenHeader
        title={category}
        subtitle={`${visible.length} dishes • ${restaurantCount} restaurants • Gulberg Greens, Islamabad`}
        right={
          <PressScale
            style={[styles.filterButton, filterCount > 0 && styles.filterButtonActive]}
            onPress={() => setFilterOpen(true)}
          >
            <Text style={[styles.filterIcon, filterCount > 0 && { color: COLORS.white }]}>☰</Text>
            {filterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{filterCount}</Text>
              </View>
            )}
          </PressScale>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        stickyHeaderIndices={types.length > 2 ? [0] : undefined}
        keyboardShouldPersistTaps="handled"
      >
        {types.length > 2 ? (
          <View style={styles.chipsWrap}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {types.map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setType(t)}
                  activeOpacity={0.8}
                  style={[styles.chip, type === t && styles.chipActive]}
                >
                  <Text style={[styles.chipText, type === t && styles.chipTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ) : (
          <View />
        )}

        {visible.length > 0 ? (
          <View style={styles.grid} key={gridKey}>
            {visible.map((food, index) => (
              <FadeFromTop key={food.id} index={index % 6} step={80} style={styles.cell}>
                <FoodCard food={food} categoryLabel={category} />
              </FadeFromTop>
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <Text style={{ fontSize: 42 }}>🍽️</Text>
            <Text style={styles.emptyTitle}>
              {filterCount > 0 ? "No dishes match your filters" : "No dishes added yet"}
            </Text>
            <Text style={styles.emptyText}>
              {filterCount > 0
                ? "Try a wider price range or lower rating."
                : `Real ${category} menu data has not been added yet.`}
            </Text>
            {filterCount > 0 && (
              <TouchableOpacity style={styles.resetButton} onPress={() => setFilters(DEFAULT_FILTERS)}>
                <Text style={styles.resetText}>Clear filters</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>

      <FilterSheet
        visible={filterOpen}
        filters={filters}
        onClose={() => setFilterOpen(false)}
        onApply={setFilters}
        title={`Filter ${category} dishes`}
        priceLabel="Price range (Rs)"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingBottom: 40 },
  chipsWrap: { backgroundColor: COLORS.background, paddingVertical: 8, marginHorizontal: -18, paddingHorizontal: 18 },
  chips: { gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.brown, borderColor: COLORS.brown },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.brown },
  chipTextActive: { color: COLORS.white },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 15, marginTop: 6 },
  cell: { width: "48.5%" },
  filterButton: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  filterButtonActive: { backgroundColor: COLORS.brown, borderColor: COLORS.brown },
  filterIcon: { fontSize: 18, color: COLORS.brown },
  filterBadge: {
    position: "absolute",
    right: -4,
    top: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.heart,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  filterBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: "800" },
  resetButton: { backgroundColor: COLORS.brown, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 12, marginTop: 16 },
  resetText: { color: COLORS.white, fontWeight: "800" },
  empty: { alignItems: "center", paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: COLORS.brown, marginTop: 12 },
  emptyText: { color: COLORS.muted, marginTop: 6 },
});
