import { StyleSheet } from "react-native";
import { C } from "./walletTransactionUtils";

export const s = StyleSheet.create({

  safe: {
    flex: 1,
    backgroundColor: C.white,
  },

  content: {
    flex: 1,
    backgroundColor: C.bg,
    paddingHorizontal: 16,
    paddingTop: 14,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    gap: 10,
  },

  back: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  headerCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    color: C.dark,
    fontSize: 17,
    fontWeight: "800",
    textAlign: "center",
  },

  headerSub: {
    color: C.gray,
    fontSize: 12,
    marginTop: 3,
    fontWeight: "500",
  },

  filterContainer: {
    flexShrink: 0,
    width: "100%",
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: C.line,
    height: 48,
    flexShrink: 0,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    color: C.dark,
    fontSize: 14,
    paddingVertical: 0,
    paddingHorizontal: 0,
    textAlignVertical: "center",
  },

  clearSearch: {
    width: 28,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  tabs: {
    flexDirection: "row",
    backgroundColor: "#E9EDF3",
    borderRadius: 13,
    padding: 4,
    marginTop: 12,
    height: 46,
    flexShrink: 0,
  },

  tab: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },

  activeTab: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  tabText: {
    color: "#526174",
    fontWeight: "600",
    fontSize: 13,
    lineHeight: 18,
    includeFontPadding: false,
    textAlign: "center",
  },

  activeTabText: {
    color: "#C2410C",
    fontWeight: "800",
  },

  statusContainer: {
    height: 44,
    minHeight: 44,
    flexShrink: 0,
    marginTop: 10,
    justifyContent: "center",
  },

  statusScroll: {
    flex: 1,
    height: 44,
    minHeight: 44,
    flexGrow: 0,
    flexShrink: 0,
  },

  statusFilters: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 4,
    gap: 8,
  },

  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    height: 36,
    minHeight: 36,
    flexShrink: 0,

    paddingHorizontal: 13,
    gap: 5,

    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 10,
  },

  filterChipActive: {
    backgroundColor: "#FFF0E5",
    borderColor: "#FDBA74",
  },

  filterChipText: {
    color: "#526174",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 18,
    includeFontPadding: false,
    textAlignVertical: "center",
    textAlign: "center",
  },

  filterChipTextActive: {
    color: "#C2410C",
    fontWeight: "700",
  },

  listHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    marginBottom: 12,
    flexShrink: 0,
  },

  listTitle: {
    color: C.dark,
    fontWeight: "800",
    fontSize: 16,
  },

  count: {
    color: C.gray,
    fontSize: 12,
    fontWeight: "500",
  },

  transaction: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    borderWidth: 1,
    borderColor: C.line,
  },

  transactionIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  transactionMain: {
    flex: 1,
    minWidth: 0,
  },

  transactionTitle: {
    color: C.dark,
    fontWeight: "700",
    fontSize: 14,
  },

  transactionDate: {
    color: C.gray,
    fontSize: 11,
    marginTop: 5,
  },

  statusPill: {
    alignSelf: "flex-start",
    justifyContent: "center",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    marginTop: 6,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "700",
    lineHeight: 14,
    includeFontPadding: false,
  },

  amountCol: {
    alignItems: "flex-end",
    justifyContent: "center",
    maxWidth: "42%",
    flexShrink: 1,
  },

  amount: {
    fontWeight: "800",
    fontSize: 14,
    textAlign: "right",
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 10,
  },

  muted: {
    color: C.gray,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },

  emptyTitle: {
    fontWeight: "800",
    color: C.dark,
    fontSize: 16,
  },

  error: {
    color: C.red,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },

  retry: {
    backgroundColor: C.orange,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 6,
  },

  retryText: {
    color: C.white,
    fontWeight: "800",
    fontSize: 13,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    justifyContent: "flex-end",
  },

  sheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: "85%",
  },

  handle: {
    width: 36,
    height: 4,
    borderRadius: 4,
    backgroundColor: "#CBD5E1",
    alignSelf: "center",
    marginBottom: 16,
  },

  sheetTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  sheetTitle: {
    color: C.dark,
    fontWeight: "800",
    fontSize: 18,
  },

  sheetAmount: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    gap: 8,
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    marginVertical: 16,
  },

  sheetAmountText: {
    color: C.dark,
    fontSize: 28,
    fontWeight: "800",
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    paddingVertical: 14,
    gap: 12,
  },

  detailLabel: {
    color: C.gray,
    fontSize: 13,
    flex: 1,
  },

  detailValue: {
    color: C.dark,
    fontSize: 13,
    fontWeight: "600",
    flex: 1.6,
    textAlign: "right",
  },

  closeButton: {
    backgroundColor: C.orange,
    borderRadius: 13,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },

  closeText: {
    color: C.white,
    fontWeight: "800",
    fontSize: 14,
  },
});
