/**
 * Chuẩn hóa dữ liệu vị trí từ API.
 * Backend LocationDTO sử dụng id_location kiểu String (có thể là UUID).
 * Tuyệt đối không ép ID sang Number.
 */

export const getLocationId = (location) =>
  location?.id_location ??
  location?.idLocation ??
  location?.locationId ??
  location?.id ??
  null;

export const buildLocationName = (location = {}) =>
  [
    location.ward,
    location.district,
    location.conscious,
  ]
    .map((value) => String(value ?? "").trim())
    .filter(Boolean)
    .join(", ") || "Khu vực chưa cập nhật";

/**
 * Hỗ trợ các dạng:
 * 1. { message, httpStatus, data: [...] }        DataDTO
 * 2. { data: { message, data: [...] } }          Axios response bọc DataDTO
 * 3. { data: { data: [...] } }
 * 4. [...]                                       Mảng trực tiếp
 */
export const extractLocationArray = (response) => {
  let current = response;

  for (let depth = 0; depth < 6; depth += 1) {
    if (Array.isArray(current)) return current;
    if (!current || typeof current !== "object") return [];

    const possibleArrays = [
      current.data,
      current.content,
      current.result,
      current.locations,
      current.items,
    ];

    const found = possibleArrays.find(Array.isArray);
    if (found) return found;

    // Ưu tiên đi sâu vào data vì DataDTO dùng trường này.
    if (current.data && typeof current.data === "object") {
      current = current.data;
      continue;
    }

    if (current.result && typeof current.result === "object") {
      current = current.result;
      continue;
    }

    break;
  }

  return [];
};

export const normalizeLocation = (raw) => {
  if (!raw || typeof raw !== "object") return null;

  const rawId = getLocationId(raw);
  if (rawId === null || rawId === undefined || String(rawId).trim() === "") {
    return null;
  }

  const location = {
    ...raw,
    id: String(rawId),
    id_location: String(rawId),
    ward: raw.ward ?? "",
    district: raw.district ?? "",
    conscious: raw.conscious ?? "",
    created_at: raw.created_at ?? raw.createdAt ?? null,
    updated_at: raw.updated_at ?? raw.updatedAt ?? null,
  };

  return {
    ...location,
    name: buildLocationName(location),
  };
};

export const normalizeLocations = (response) => {
  const rows = extractLocationArray(response);
  const map = new Map();

  rows.forEach((row) => {
    const normalized = normalizeLocation(row);
    if (normalized) map.set(normalized.id, normalized);
  });

  return Array.from(map.values());
};

export const isSameLocation = (a, b) =>
  a !== null &&
  a !== undefined &&
  b !== null &&
  b !== undefined &&
  String(a) === String(b);

export const getApiErrorMessage = (error, fallback = "Đã xảy ra lỗi. Vui lòng thử lại.") => {
  const responseData = error?.response?.data;

  if (typeof responseData?.message === "string" && responseData.message.trim()) {
    return responseData.message;
  }

  if (typeof responseData?.error === "string" && responseData.error.trim()) {
    return responseData.error;
  }

  if (typeof error?.message === "string" && error.message.trim()) {
    return error.message;
  }

  return fallback;
};

export const getTechnicianIdFromUser = (user) => {
  if (!user) return null;

  const candidates = [
    user.id_user,
    user.idUser,
    user.id_technician,
    user.idTechnician,
    user.technicianId,
    user.id,
    user.user?.id_user,
    user.user?.idUser,
    user.user?.id,
  ];

  const id = candidates.find(
    (value) => value !== null && value !== undefined && String(value).trim() !== ""
  );

  return id === undefined ? null : String(id);
};
