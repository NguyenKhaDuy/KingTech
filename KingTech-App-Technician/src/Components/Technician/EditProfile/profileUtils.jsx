export const CUSTOMER_PROFILE_API = "/customer/profile/";
export const TECHNICIAN_PROFILE_API = "/technician/profile/";

export const getUserRole = (user) => {
  if (!user) return "CUSTOMER";

  const rawRole =
    user.role ||
    user.role_name ||
    user.roleName ||
    user.authorities?.[0]?.authority ||
    user.roles?.[0]?.authority ||
    user.roles?.[0] ||
    user.authorities?.[0] ||
    "CUSTOMER";

  const role = String(
    typeof rawRole === "object"
      ? rawRole.authority || rawRole.name || ""
      : rawRole,
  )
    .toUpperCase()
    .replace(/^ROLE_/, "")
    .trim();

  return role.includes("TECHNICIAN") ? "TECHNICIAN" : "CUSTOMER";
};

export const formatDOB = (value) => {
  if (!value) return "";

  let year, month, day;

  if (Array.isArray(value)) {
    [year, month, day] = value;
  } else if (typeof value === "string") {
    const parts = value.trim().split(/[-/]/);

    if (parts.length !== 3) return "";

    if (String(parts[0]).length === 4) {
      [year, month, day] = parts;
    } else {
      [day, month, year] = parts;
    }
  } else {
    return "";
  }

  year = Number(year);
  month = Number(month);
  day = Number(day);

  if (!year || !month || !day) return "";

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return "";
  }

  const pad = (n) => String(n).padStart(2, "0");

  return `${pad(day)}/${pad(month)}/${year}`;
};

export const parseDOB = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  const pad = (n) => String(n).padStart(2, "0");

  return `${year}-${pad(month)}-${pad(day)}`;
};

export const formatDateTime = (value) => {
  if (!value) return "Chưa có thông tin";

  const str = String(value).trim();

  // Dạng DD-MM-YYYY HH:mm:ss hoặc DD/MM/YYYY HH:mm:ss
  const match = str.match(
    /^(\d{2})[-/](\d{2})[-/](\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/,
  );

  if (match) {
    const [, day, month, year, hour, minute, second] = match;

    return hour !== undefined
      ? `${day}/${month}/${year} ${hour}:${minute}:${second || "00"}`
      : `${day}/${month}/${year}`;
  }

  // Dạng ISO hoặc ngày giờ JavaScript có thể phân tích
  const date = new Date(str);

  if (!Number.isNaN(date.getTime())) {
    const pad = (n) => String(n).padStart(2, "0");

    return (
      `${pad(date.getDate())}/` +
      `${pad(date.getMonth() + 1)}/` +
      `${date.getFullYear()} ` +
      `${pad(date.getHours())}:` +
      `${pad(date.getMinutes())}:` +
      `${pad(date.getSeconds())}`
    );
  }

  return str;
};
