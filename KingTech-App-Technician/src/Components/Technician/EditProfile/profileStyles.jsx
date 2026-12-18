import { StyleSheet } from "react-native";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  background: "#F8FAFC",
  white: "#FFFFFF",
  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E8EDF3",
  success: "#16A34A",
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingCard: {
    minWidth: 210,
    alignItems: "center",
    padding: 25,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  loadingText: {
    marginTop: 14,
    fontSize: 13,
    color: COLORS.secondary,
    fontWeight: "600",
  },
  keyboardContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 17,
    paddingBottom: 42,
  },

  // Header sáng, không dùng nền cam ở vùng status bar.
  header: {
    minHeight: 74,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    marginLeft: 13,
  },
  headerRight: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 4,
    fontWeight: "500",
  },

  // Role card
  roleContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: 19,
    padding: 14,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  roleIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  roleTextContainer: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },
  roleDescription: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
    lineHeight: 16,
  },
  verifiedBadge: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },

  // Shared section headings
  form: {
    marginTop: 23,
    paddingHorizontal: 19,
  },
  sectionOuter: {
    paddingHorizontal: 19,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  sectionIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeadingText: {
    flex: 1,
    marginLeft: 11,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 3,
  },

  // Inputs
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: "700",
    marginBottom: 8,
  },
  inputWrapper: {
    minHeight: 54,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    marginLeft: 10,
    paddingVertical: 12,
    fontSize: 13,
    color: COLORS.text,
  },
  multilineWrapper: {
    minHeight: 91,
    alignItems: "flex-start",
    paddingTop: 13,
  },
  multilineIcon: {
    marginTop: 3,
  },
  multilineInput: {
    minHeight: 68,
    textAlignVertical: "top",
  },
  helperText: {
    fontSize: 10,
    color: COLORS.muted,
    lineHeight: 15,
    marginTop: -9,
    marginBottom: 16,
    marginLeft: 2,
  },

  // Gender selector
  genderRow: {
    flexDirection: "row",
    gap: 11,
  },
  genderBtn: {
    flex: 1,
    minHeight: 51,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  genderActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  genderText: {
    color: COLORS.secondary,
    fontWeight: "700",
    fontSize: 13,
  },
  genderTextActive: {
    color: COLORS.white,
  },

  // Technician details
  technicianSection: {
    marginTop: 4,
    marginBottom: 22,
    padding: 16,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
  },

  // Account details
  accountInfo: {
    marginTop: 3,
    marginBottom: 4,
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  infoIcon: {
    width: 41,
    height: 41,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.text,
  },

  // Save button + footer
  saveContainer: {
    paddingHorizontal: 19,
    marginTop: 22,
  },
  saveBtn: {
    minHeight: 55,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 17,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  saveBtnDisabled: {
    opacity: 0.7,
  },
  saveText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 14,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 17,
    marginBottom: 5,
    gap: 6,
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 10,
  },
});

export default styles;
