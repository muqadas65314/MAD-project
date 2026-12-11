import { router } from "expo-router";
import { useMemo, useRef, useState } from "react";
import {
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { FadeFromTop, Floating, PressScale } from "../animations";
import { FilterSheet } from "../components/FilterSheet";
import { RestaurantCard } from "../components/RestaurantCard";
import { Screen } from "../components/Screen";
import { COLORS } from "../constants/colors";
import { useAppData } from "../context/app-data-context";
import { useAuth } from "../context/auth-context";
import { foods } from "../database/foods";
import { restaurants } from "../database/restaurants";
import { suggestRestaurants } from "../utils/fuzzy";
import {
  activeFilterCount,
  applyFilters,
  DEFAULT_FILTERS,
  Filters,
} from "../utils/restaurant-helpers";

const categories = [
  { name: "Fast Food", image: require("../../assets/images/homeIcons/fastfood.jpg") },
  { name: "Pizza", image: require("../../assets/images/homeIcons/pizza.jpeg") },
  { name: "Biryani", image: require("../../assets/images/homeIcons/biryani.jpg") },
  { name: "Desi", image: require("../../assets/images/homeIcons/desi.jpeg") },
  { name: "Desserts", image: require("../../assets/images/homeIcons/desserts.jpg") },
  { name: "Chinese", image: require("../../assets/images/homeIcons/chinese.jpeg") },
  { name: "Drinks", image: require("../../assets/images/homeIcons/drinks.jpeg") },
];

export default function HomeScreen() {
  const { selectedLocation } = useAppData();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const stuckRef = useRef(false);

  const filterCount = activeFilterCount(filters);

  const visibleRestaurants = useMemo(() => {
    const query = searchQuery.trim();
    let base = restaurants;

    if (query) {
      const fuzzy = suggestRestaurants(query, restaurants, restaurants.length);
      const ids = new Set(fuzzy.map((r) => r.id));
      const lower = query.toLowerCase();

      // also include restaurants that serve a dish / address matching the text
      restaurants.forEach((r) => {
        const dishMatch = foods.some(
          (f) => f.restaurantId === r.id && f.name.toLowerCase().includes(lower),
        );
        if (dishMatch || r.address.toLowerCase().includes(lower)) ids.add(r.id);
      });

      const ordered = fuzzy.concat(restaurants.filter((r) => ids.has(r.id) && !fuzzy.includes(r)));
      base = ordered;
    }

    return applyFilters(base, filters);
  }, [searchQuery, filters]);

  // Make the search bar get a shadow only when it is stuck at the top
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const isStuck = event.nativeEvent.contentOffset.y > 90;
    if (isStuck !== stuckRef.current) {
      stuckRef.current = isStuck;
      setStuck(isStuck);
    }
  };

  const openCategory = (name: string) => router.push(`/category/${encodeURIComponent(name)}` as any);

  const clearAll = () => {
    setSearchQuery("");
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        stickyHeaderIndices={[1]}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={32}
      >
        {/* 0 - LOCATION HEADER */}
        <FadeFromTop index={0} style={styles.header}>
          <View style={styles.locationArea}>
            <TouchableOpacity
              style={styles.locationIconBox}
              onPress={() => router.push("/location")}
              activeOpacity={0.75}
            >
              <Image
                source={require("../../assets/images/homeIcons/google-maps.png")}
                style={styles.locationIconImage}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.locationInfo}
              onPress={() => router.push({ pathname: "/location", params: { detect: "1" } })}
              activeOpacity={0.75}
            >
              <Text style={styles.deliverLabel}>DELIVER TO</Text>
              <Text style={styles.locationText} numberOfLines={1}>
                {selectedLocation || "Select your location"}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => router.navigate("/profile")}
            activeOpacity={0.75}
          >
            {user?.avatarUri ? (
              <Image source={{ uri: user.avatarUri }} style={styles.profileImage} />
            ) : (
              <Text style={styles.profileIcon}>👤</Text>
            )}
          </TouchableOpacity>
        </FadeFromTop>

        {/* 1 - STICKY SEARCH BAR + FILTER */}
        <View style={[styles.stickyWrap, stuck && styles.stickyShadow]}>
          <FadeFromTop index={1} style={styles.searchRow}>
            <View style={styles.searchContainer}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search dishes, burgers, biryani, pizza..."
                placeholderTextColor="#A99A90"
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")} hitSlop={8}>
                  <Text style={styles.clearText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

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
          </FadeFromTop>
        </View>

        {/* 2 - CATEGORIES */}
        <FadeFromTop index={2} style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Explore Categories</Text>
            <Text style={styles.sectionSubtitle}>Choose what you are craving</Text>
          </View>
        </FadeFromTop>

        <FadeFromTop index={3}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {categories.map((item, index) => (
              <PressScale key={item.name} style={styles.categoryChip} onPress={() => openCategory(item.name)}>
                <Floating amplitude={3} sway={2} duration={2400 + index * 220} delay={index * 160}>
                  <Image source={item.image} style={styles.categoryImage} resizeMode="cover" />
                </Floating>
                <Text style={styles.categoryText}>{item.name}</Text>
              </PressScale>
            ))}
          </ScrollView>
        </FadeFromTop>

        {/* 3 - RESTAURANTS */}
        <FadeFromTop index={4} style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Popular Restaurants</Text>
            <Text style={styles.sectionSubtitle}>
              {visibleRestaurants.length} places in Gulberg Greens
            </Text>
          </View>

          {(filterCount > 0 || searchQuery) && (
            <TouchableOpacity onPress={clearAll}>
              <Text style={styles.viewAll}>Clear all</Text>
            </TouchableOpacity>
          )}
        </FadeFromTop>

        {visibleRestaurants.length > 0 ? (
          <View style={styles.restaurantList}>
            {visibleRestaurants.map((item, index) => (
              <FadeFromTop
                key={item.id}
                index={index % 6}
                step={70}
                delay={450}
                style={styles.restaurantWrapper}
              >
                <RestaurantCard item={item} />
              </FadeFromTop>
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔎</Text>
            <Text style={styles.emptyTitle}>No restaurants found</Text>
            <Text style={styles.emptyText}>Try another search or change the filters.</Text>
            <TouchableOpacity style={styles.resetButton} onPress={clearAll}>
              <Text style={styles.resetButtonText}>Clear search & filters</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <FilterSheet
        visible={filterOpen}
        filters={filters}
        onClose={() => setFilterOpen(false)}
        onApply={setFilters}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 120 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  locationArea: { flex: 1, flexDirection: "row", alignItems: "center", minWidth: 0 },
  locationIconBox: {
    width: 49,
    height: 49,
    borderRadius: 17,
    backgroundColor: "#E4EDE0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },
  locationIconImage: { width: 29, height: 29 },
  locationInfo: { flex: 1, minWidth: 0 },
  deliverLabel: { fontSize: 11, fontWeight: "800", color: "#71836B", letterSpacing: 1 },
  locationText: { fontSize: 15, fontWeight: "800", color: "#343B32", marginTop: 4 },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: COLORS.cream,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
    overflow: "hidden",
  },
  profileImage: { width: 48, height: 48 },
  profileIcon: { fontSize: 23 },

  // sticky search bar (background must be solid so content hides behind it)
  stickyWrap: {
    marginHorizontal: -18,
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 12,
    backgroundColor: COLORS.background,
  },
  stickyShadow: {
    elevation: 6,
    shadowColor: COLORS.brown,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  searchContainer: {
    flex: 1,
    height: 50,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
  },
  searchIcon: { fontSize: 27, color: "#839487", marginRight: 9 },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.brown },
  clearText: { color: COLORS.orange, fontSize: 18, padding: 5 },
  filterButton: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  filterButtonActive: { backgroundColor: COLORS.brown, borderColor: COLORS.brown },
  filterIcon: { fontSize: 20, color: COLORS.brown },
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

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 19, fontWeight: "800", color: COLORS.brown },
  sectionSubtitle: { fontSize: 12, color: COLORS.muted, marginTop: 5 },
  viewAll: { color: COLORS.orange, fontWeight: "700", fontSize: 12 },

  categoryList: { gap: 11, paddingBottom: 24 },
  categoryChip: {
    width: 105,
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryImage: { width: 87, height: 70, borderRadius: 11 },
  categoryText: { color: COLORS.brown, fontSize: 11, fontWeight: "700", marginTop: 8, marginBottom: 3 },

  restaurantList: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 15 },
  restaurantWrapper: { width: "48.5%" },

  emptyContainer: { alignItems: "center", paddingVertical: 45 },
  emptyIcon: { fontSize: 42 },
  emptyTitle: { fontSize: 18, fontWeight: "bold", color: COLORS.brown, marginTop: 12 },
  emptyText: { color: COLORS.muted, fontSize: 12, textAlign: "center", marginTop: 8 },
  resetButton: {
    backgroundColor: COLORS.brown,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 18,
  },
  resetButtonText: { color: COLORS.white, fontWeight: "bold" },
});
