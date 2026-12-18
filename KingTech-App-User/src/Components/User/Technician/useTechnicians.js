import { useEffect, useMemo, useRef, useState } from "react";
import { apiGet } from "../../../utils/api";
import avatar_default from "../../../../assets/avatar_default.jpg";
import {
  getName,
  getServicesFromTechnician,
  getSkillsFromTechnician,
} from "./technicianUtils";
export default function useTechnicians(route) {
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const [serviceIds, setServiceIds] = useState({});
  const [servicesReady, setServicesReady] = useState(false);
  const requestId = useRef(0);
  const [technicians, setTechnicians] = useState([]);
  const [skills, setSkills] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState("Tất cả");
  const [selectedService, setSelectedService] = useState(
    route?.params?.selectedService || "Tất cả",
  );
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingPage, setLoadingPage] = useState(false);
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const serviceName = route?.params?.selectedService;

    if (serviceName) {
      setSelectedService(serviceName);
      setSearch("");
      setKeyword("");
    }
  }, [route?.params?.selectedService]);

  const loadData = async () => {
    setLoading(true);

    try {
      await Promise.all([fetchSkills(), fetchServices()]);
    } catch (error) {
      console.error("Load technician data error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setKeyword(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const serviceId = serviceIds[selectedService];

  useEffect(() => {
    if (!servicesReady) return;
    setPage(1);
    setTotalPages(1);
    fetchTechnicians(1);
    return () => {
      requestId.current += 1;
    };
  }, [keyword, selectedService, serviceId, servicesReady]);

  const fetchTechnicians = async (pageNo = 1) => {
    const currentId = ++requestId.current;
    setLoadingPage(true);
    setPageError("");
    setPage(pageNo);
    try {
      let endpoint = "/all/technician/";
      const params = { pageNo };
      if (selectedService !== "Tất cả") {
        if (!serviceId) throw new Error("Không tìm thấy ID dịch vụ");
        endpoint = "/technician/searchService/";
        params.id_service = serviceId;
      } else if (keyword) {
        endpoint = "/technician/searchName/";
        params.name_technician = keyword;
      }
      const res = await apiGet(endpoint, { params });

      const data = Array.isArray(res?.data) ? res.data : [];

      const mapped = await Promise.all(
        data.map(async (t) => {
          let detail = {};

          try {
            if (t.id_user) {
              const detailRes = await apiGet(
                `/detail-technician/id=${encodeURIComponent(t.id_user)}`,
              );

              detail = detailRes?.data || {};
            }
          } catch (error) {
            console.log("Không lấy được detail technician:", t.id_user);
          }

          const skillsFromList = getSkillsFromTechnician(t);
          const skillsFromDetail = getSkillsFromTechnician(detail);

          const servicesFromList = getServicesFromTechnician(t);

          const servicesFromDetail = getServicesFromTechnician(detail);

          const finalSkills = [
            ...new Set([...skillsFromList, ...skillsFromDetail]),
          ];

          const finalServices = [
            ...new Set([...servicesFromList, ...servicesFromDetail]),
          ];

          const avatarBase64 = detail.avatarBase64 || t.avatarBase64 || "";

          return {
            id:
              t.id_user ?? t.idUser ?? detail.id_user ?? detail.idUser ?? null,

            name: detail.full_name || t.full_name || t.name || "Chưa cập nhật",

            skills: finalSkills,

            services: finalServices,

            avatar: avatarBase64
              ? `data:image/jpeg;base64,${avatarBase64}`
              : avatar_default,

            rating: Math.max(
              0,
              Math.min(5, Number(detail.total_star ?? t.total_star ?? 0) || 0),
            ),

            location:
              detail.working_area ||
              detail.workingArea ||
              detail.address ||
              t.working_area ||
              t.workingArea ||
              t.address ||
              "",
          };
        }),
      );

      if (currentId !== requestId.current) return;
      const pages = Number(
        res?.total_page ?? res?.totalPages ?? res?.totalPage ?? 1,
      );
      setTotalPages(
        Number.isFinite(pages) ? Math.max(1, Math.floor(pages)) : 1,
      );
      setTechnicians(mapped);
      setPage(Number(res?.current_page) || pageNo);
    } catch (error) {
      if (currentId !== requestId.current) return;
      setTechnicians([]);
      console.error("API technician error:", error);
      setPageError("Không tải được danh sách kỹ thuật viên. Vui lòng thử lại.");
    } finally {
      if (currentId === requestId.current) setLoadingPage(false);
    }
  };

  const changePage = (nextPage) => {
    if (
      loadingPage ||
      search.trim() !== keyword ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === page
    )
      return;
    fetchTechnicians(nextPage);
  };

  const fetchSkills = async () => {
    try {
      const res = await apiGet("/skill/");

      const data = Array.isArray(res?.data) ? res.data : [];

      const names = data
        .map((item) => item.skill_name || item.skillName || item.name || "")
        .filter(Boolean)
        .map((item) => String(item).trim());

      setSkills(["Tất cả", ...new Set(names)]);
    } catch (error) {
      console.error("Lỗi lấy skill:", error);
      setSkills(["Tất cả"]);
    }
  };

  const fetchServices = async () => {
    try {
      const res = await apiGet("/service/all/");

      const data = Array.isArray(res?.data) ? res.data : [];

      const ids = {};
      const names = [];
      for (const item of data) {
        const name = getName(item);
        const id =
          item.id_service ?? item.idService ?? item.serviceId ?? item.id;
        if (!name || id == null) continue;
        ids[name] = String(id);
        names.push(name);
      }
      setServiceIds(ids);
      setServices(["Tất cả", ...new Set(names)]);
    } catch (error) {
      console.error("Lỗi lấy service:", error);
      setServices(["Tất cả"]);
    } finally {
      setServicesReady(true);
    }
  };

  const filtered = useMemo(() => {
    return technicians.filter((technician) => {
      const matchSkill =
        selectedSkill === "Tất cả" ||
        technician.skills.some(
          (skill) => skill.toLowerCase() === selectedSkill.toLowerCase(),
        );
      return matchSkill;
    });
  }, [technicians, selectedSkill]);

  const resetFilters = () => {
    setSearch("");
    setKeyword("");
    setSelectedSkill("Tất cả");
    setSelectedService("Tất cả");
  };
  return {
    search,
    setSearch,
    keyword,
    setKeyword,
    skills,
    services,
    selectedSkill,
    setSelectedSkill,
    selectedService,
    setSelectedService,
    loading,
    page,
    totalPages,
    loadingPage,
    pageError,
    filtered,
    fetchTechnicians,
    changePage,
    resetFilters,
  };
}
