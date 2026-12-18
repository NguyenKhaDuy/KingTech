import {
  apiGet,
  apiPut,
  apiDelete,
  getToken as getStoredToken,
} from "../../../utils/api";

export const getToken = async () => {
  const token = await getStoredToken();

  if (!token) {
    throw new Error("Không tìm thấy token đăng nhập!");
  }

  const cleanToken = String(token).replace(/^Bearer\s+/i, "");
  return `Bearer ${cleanToken}`;
};

const handleApiError = (error) => {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.response?.data?.detail ||
    error?.message ||
    "Đã xảy ra lỗi khi kết nối đến máy chủ.";

  throw new Error(message);
};

const mapServices = (response) => {
  const data = response?.data ?? response;
  const services = Array.isArray(data)
    ? data
    : Array.isArray(data?.content)
      ? data.content
      : Array.isArray(data?.data)
        ? data.data
        : [];

  return services.map((service) => ({
    ...service,
    id: service.id ?? service.id_service ?? service.idService ?? service.service_id,
    name:
      service.name ??
      service.nameService ??
      service.service_name ??
      service.title ??
      "Dịch vụ",
  }));
};

export const getAllServices = async () => {
  try {
    return mapServices(await apiGet("/service/all/"));
  } catch (error) {
    handleApiError(error);
  }
};

export const getTechnicianServices = async (technicianId) => {
  if (!technicianId) {
    throw new Error("Không tìm thấy ID kỹ thuật viên!");
  }

  try {
    const response = await apiGet(
      `/technician/profile/service/id=${encodeURIComponent(String(technicianId))}`
    );
    return mapServices(response);
  } catch (error) {
    handleApiError(error);
  }
};

export const addTechnicianService = async (technicianId, serviceId) => {
  if (!technicianId) {
    throw new Error("Không tìm thấy ID kỹ thuật viên!");
  }
  if (serviceId === null || serviceId === undefined || serviceId === "") {
    throw new Error("Vui lòng chọn dịch vụ!");
  }

  try {
    return await apiPut("/technician/profile/service/", {
      id_user: technicianId,
      id_service: serviceId,
    });
  } catch (error) {
    handleApiError(error);
  }
};

export const deleteTechnicianService = async (technicianId, serviceId) => {
  if (!technicianId) {
    throw new Error("Không tìm thấy ID kỹ thuật viên!");
  }
  if (serviceId === null || serviceId === undefined || serviceId === "") {
    throw new Error("Không tìm thấy ID dịch vụ!");
  }

  try {
    return await apiDelete("/technician/profile/service/", {
      data: {
        id_user: technicianId,
        id_service: serviceId,
      },
    });
  } catch (error) {
    handleApiError(error);
  }
};
