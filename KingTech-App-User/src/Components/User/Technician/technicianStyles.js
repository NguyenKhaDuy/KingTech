import { StyleSheet } from "react-native";
export default StyleSheet.create({
  filterPanel: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    marginBottom: 22,
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 0,
    gap: 12,
  },
  pageButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 14,
    height: 42,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#FED7AA",
    borderRadius: 12,
  },
  pageDisabled: { opacity: 0.4 },
  pageButtonText: { color: "#F97316", fontWeight: "700", fontSize: 13 },
  pageNumber: { color: "#334155", fontWeight: "700", fontSize: 14 },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },

  loadingText: {
    marginTop: 12,
    color: "#777D87",
    fontSize: 13,
  },

  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },

  headerContent: {
    flex: 1,
  },

  headerSmall: {
    color: "#EA580C",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 4,
  },

  headerTitle: {
    color: "#0F172A",
    fontSize: 23,
    fontWeight: "800",
  },

  headerSubtitle: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 5,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FFF7ED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  content: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },

  searchBox: {
    height: 52,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  input: {
    flex: 1,
    height: "100%",
    marginLeft: 9,
    color: "#25282E",
    fontSize: 14,
  },

  filterSection: {
    marginBottom: 16,
  },

  filterTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
  },

  filterTitleLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  filterTitle: {
    marginLeft: 7,
    color: "#0F172A",
    fontSize: 14,
    fontWeight: "800",
  },

  filterHint: {
    color: "#64748B",
    fontSize: 10,
  },

  filterContent: {
    paddingRight: 8,
  },

  filterChip: {
    height: 36,
    paddingHorizontal: 13,
    borderRadius: 11,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginRight: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  filterChipActive: {
    backgroundColor: "#FFF7ED",
    borderColor: "#FDBA74",
  },

  filterText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "600",
  },

  filterTextActive: {
    color: "#EA580C",
    fontWeight: "700",
  },

  resultHeader: {
    marginTop: 4,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },

  resultHeaderLeft: {
    flex: 1,
  },

  resultTitle: {
    color: "#0F172A",
    fontSize: 17,
    fontWeight: "800",
  },

  resultSubtitle: {
    color: "#8B919B",
    fontSize: 11,
    marginTop: 3,
  },

  clearFilter: {
    color: "#F97316",
    fontSize: 12,
    fontWeight: "800",
    marginLeft: 10,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: "#F0F1F3",
  },

  info: {
    flex: 1,
    marginLeft: 13,
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  name: {
    flexShrink: 1,
    color: "#0F172A",
    fontSize: 16,
    fontWeight: "800",
  },

  verified: {
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: "#F97316",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 6,
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },

  stars: {
    flexDirection: "row",
    alignItems: "center",
  },

  ratingValue: {
    color: "#333840",
    fontSize: 12,
    fontWeight: "800",
    marginLeft: 5,
  },

  ratingLabel: {
    color: "#64748B",
    fontSize: 10,
    marginLeft: 3,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: "95%",
  },

  locationText: {
    flex: 1,
    color: "#64748B",
    fontSize: 11,
    marginLeft: 4,
  },

  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 14,
  },

  sectionBlock: {
    marginBottom: 14,
  },

  blockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
  },

  blockTitleLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  orangeIconBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: "#FFF7ED",
    justifyContent: "center",
    alignItems: "center",
  },

  grayIconBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: "#F1F3F5",
    justifyContent: "center",
    alignItems: "center",
  },

  blockTitle: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "800",
    marginLeft: 8,
  },

  countBadge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: "#F0F1F3",
    justifyContent: "center",
    alignItems: "center",
  },

  countText: {
    color: "#777E89",
    fontSize: 10,
    fontWeight: "800",
  },

  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },

  skillChip: {
    maxWidth: "100%",
    minHeight: 32,
    paddingLeft: 6,
    paddingRight: 10,
    borderRadius: 10,
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
    flexDirection: "row",
    alignItems: "center",
  },

  skillIcon: {
    width: 22,
    height: 22,
    borderRadius: 7,
    backgroundColor: "#FFEDD5",
    justifyContent: "center",
    alignItems: "center",
  },

  skillText: {
    maxWidth: 170,
    color: "#C2410C",
    fontSize: 12,
    fontWeight: "700",
    marginLeft: 5,
  },

  serviceChip: {
    maxWidth: "100%",
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E4E7EB",
    flexDirection: "row",
    alignItems: "center",
  },

  serviceText: {
    maxWidth: 170,
    color: "#5B6370",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 5,
  },

  emptySkillBox: {
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: "#F7F8F9",
    flexDirection: "row",
    alignItems: "center",
  },

  emptyText: {
    color: "#94A3B8",
    fontSize: 11,
    fontStyle: "italic",
    marginLeft: 6,
  },

  bookButton: {
    height: 47,
    borderRadius: 13,
    backgroundColor: "#F97316",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 3,
  },

  bookText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
    marginHorizontal: 9,
  },

  emptyContainer: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 35,
    paddingHorizontal: 25,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 30,
  },

  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "#FFF7ED",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 13,
  },

  emptyTitle: {
    color: "#272B31",
    fontSize: 15,
    fontWeight: "800",
  },

  emptyDescription: {
    color: "#9298A2",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 6,
  },

  resetButton: {
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#F97316",
  },

  resetButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "800",
  },
});
