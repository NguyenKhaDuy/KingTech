export const formatTime = (dateTime) => {
  if (!dateTime || typeof dateTime !== "string") {
    return "";
  }

  const [date, time] = dateTime.split(" ");

  if (!date || !time) {
    return dateTime;
  }

  const [day, month, year] = date.split("-");
  const [hour, minute] = time.split(":");

  if (!day || !month || !year) {
    return dateTime;
  }

  return `${hour}:${minute} ${day}/${month}/${year}`;
};

export const parseDateTime = (dateTime) => {
  if (!dateTime || typeof dateTime !== "string") {
    return 0;
  }

  const [date, time] = dateTime.split(" ");

  if (!date || !time) {
    return 0;
  }

  const [day, month, year] = date.split("-").map(Number);
  const [hour, minute, second] = time.split(":").map(Number);

  return new Date(
    year,
    month - 1,
    day,
    hour || 0,
    minute || 0,
    second || 0,
  ).getTime();
};

export const getNotificationIcon = (type) => {
  switch (type) {
    case "REQUEST_CREATED":
      return "briefcase-outline";

    case "PAYMENT_SUCCESS":
      return "card-outline";

    case "ASSIGNED":
      return "checkmark-circle-outline";

    case "COMPLETED":
      return "checkmark-done-circle-outline";

    case "CANCELLED":
      return "close-circle-outline";

    case "DEBT":
      return "wallet-outline";

    default:
      return "notifications-outline";
  }
};

export const getNotificationColor = (type) => {
  switch (type) {
    case "REQUEST_CREATED":
      return "#2563eb";

    case "PAYMENT_SUCCESS":
      return "#16a34a";

    case "ASSIGNED":
      return "#f59e0b";

    case "COMPLETED":
      return "#059669";

    case "CANCELLED":
      return "#ef4444";

    case "DEBT":
      return "#ea580c";

    default:
      return "#999999";
  }
};
