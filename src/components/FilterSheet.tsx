import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { COLORS } from "../constants/colors";
import { DEFAULT_FILTERS, Filters, SortKey } from "../utils/restaurant-helpers";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "az", label: "A → Z" },
  { key: "za", label: "Z → A" },
  { key: "priceLow", label: "Price: Low to High" },
  { key: "priceHigh", label: "Price: High to Low" },
  { key: "rating", label: "Top rated" },
];

const PRICE_PRESETS: { label: string; min: number | null; max: number | null }[] = [
  { label: "Under 500", min: null, max: 500 },
  { label: "500 – 1,000", min: 500, max: 1000 },
  { label: "1,000 – 2,000", min: 1000, max: 2000 },
  { label: "2,000+", min: 2000, max: null },
];

const RATINGS = [3, 3.5, 4, 4.5];

type Props = {
  visible: boolean;
  filters: Filters;
  onClose: () => void;
  onApply: (filters: Filters) => void;
  title?: string;
  priceLabel?: string;
};

const toNumber = (text: string) => {
  const n = parseInt(text.replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : null;
};

export function FilterSheet({
  visible,
  filters,
  onClose,
  onApply,
  title = "Filter restaurants",
  priceLabel = "Price range (starting price, Rs)",
}: Props) {
  const [draft, setDraft] = useState<Filters>(filters);

  useEffect(() => {
    if (visible) setDraft(filters);
  }, [visible, filters]);

  const chip = (selected: boolean, label: string, onPress: () => void) => (
    <TouchableOpacity
      key={label}
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.chip, selected && styles.chipActive]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>Sort by</Text>
            <View style={styles.chips}>
              {SORTS.map((s) =>
                chip(draft.sort === s.key, s.label, () =>
                  setDraft({ ...draft, sort: draft.sort === s.key ? "default" : s.key }),
                ),
              )}
            </View>

            <Text style={styles.label}>{priceLabel}</Text>
            <View style={styles.chips}>
              {PRICE_PRESETS.map((p) =>
                chip(
                  draft.minPrice === p.min && draft.maxPrice === p.max,
                  p.label,
                  () => setDraft({ ...draft, minPrice: p.min, maxPrice: p.max }),
                ),
              )}
            </View>

            <View style={styles.rangeRow}>
              <TextInput
                style={styles.input}
                placeholder="Min"
                placeholderTextColor="#A99A90"
                keyboardType="number-pad"
                value={draft.minPrice === null ? "" : String(draft.minPrice)}
                onChangeText={(t) => setDraft({ ...draft, minPrice: toNumber(t) })}
              />
              <Text style={styles.dash}>–</Text>
              <TextInput
                style={styles.input}
                placeholder="Max"
                placeholderTextColor="#A99A90"
                keyboardType="number-pad"
                value={draft.maxPrice === null ? "" : String(draft.maxPrice)}
                onChangeText={(t) => setDraft({ ...draft, maxPrice: toNumber(t) })}
              />
            </View>

            <Text style={styles.label}>Minimum rating</Text>
            <View style={styles.chips}>
              {chip(draft.minRating === null, "Any", () =>
                setDraft({ ...draft, minRating: null }),
              )}
              {RATINGS.map((r) =>
                chip(draft.minRating === r, `★ ${r}+`, () =>
                  setDraft({ ...draft, minRating: draft.minRating === r ? null : r }),
                ),
              )}
            </View>

            <Text style={styles.note}>
              Price and rating filters only include items whose real price / rating is available.
            </Text>
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.reset]}
              onPress={() => setDraft(DEFAULT_FILTERS)}
            >
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.apply]}
              onPress={() => {
                // keep min <= max
                let { minPrice, maxPrice } = draft;
                if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
                  [minPrice, maxPrice] = [maxPrice, minPrice];
                }
                onApply({ ...draft, minPrice, maxPrice });
                onClose();
              }}
            >
              <Text style={styles.applyText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(56,42,40,0.45)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    maxHeight: "86%",
  },
  handle: {
    alignSelf: "center",
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.border,
    marginBottom: 14,
  },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.brown, marginBottom: 6 },
  label: { fontSize: 13, fontWeight: "800", color: COLORS.text, marginTop: 18, marginBottom: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.brown, borderColor: COLORS.brown },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.brown },
  chipTextActive: { color: COLORS.white },
  rangeRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 },
  input: {
    flex: 1,
    height: 46,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    paddingHorizontal: 14,
    color: COLORS.brown,
    fontWeight: "700",
  },
  dash: { color: COLORS.muted, fontSize: 18 },
  note: { fontSize: 11, color: COLORS.muted, marginTop: 16, lineHeight: 16 },
  actions: { flexDirection: "row", gap: 12, marginTop: 16 },
  actionButton: { flex: 1, height: 50, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  reset: { backgroundColor: COLORS.cream },
  resetText: { color: COLORS.brown, fontWeight: "800" },
  apply: { backgroundColor: COLORS.brown },
  applyText: { color: COLORS.white, fontWeight: "800" },
});
