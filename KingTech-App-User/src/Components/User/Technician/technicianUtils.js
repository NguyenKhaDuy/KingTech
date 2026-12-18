const getName = (item) => {
  if (!item) return "";

  if (typeof item === "string") {
    return item.trim();
  }

  if (typeof item === "number") {
    return String(item);
  }

  if (typeof item !== "object") {
    return "";
  }

  const name =
    item.nameService ||
    item.name_service ||
    item.service_name ||
    item.serviceName ||
    item.service?.nameService ||
    item.service?.name_service ||
    item.service?.service_name ||
    item.service?.serviceName ||
    item.service?.name ||
    item.serviceDTO?.nameService ||
    item.serviceDTO?.name_service ||
    item.serviceDTO?.service_name ||
    item.serviceDTO?.serviceName ||
    item.serviceDTO?.name ||
    item.name ||
    "";

  return typeof name === "string" ? name.trim() : "";
};

const normalizeList = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    const result = [];

    value.forEach((item) => {
      if (typeof item === "string") {
        item
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
          .forEach((x) => result.push(x));
      } else {
        const name = getName(item);

        if (name) {
          result.push(name);
        }
      }
    });

    return [...new Set(result)];
  }

  if (typeof value === "string") {
    return [
      ...new Set(
        value
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      ),
    ];
  }

  if (typeof value === "object") {
    const name = getName(value);
    return name ? [name] : [];
  }

  return [];
};

const getServicesFromTechnician = (technician) => {
  const fields = [
    technician?.technicianServiceDTOS,
    technician?.technicianServiceDtos,
    technician?.technicianServices,
    technician?.technician_services,
    technician?.nameServiceTechnician,
    technician?.name_service_technician,
    technician?.serviceTechnician,
    technician?.service_technician,
    technician?.services,
    technician?.serviceList,
    technician?.service_list,
    technician?.listService,
    technician?.list_service,
    technician?.service,
  ];

  for (const field of fields) {
    const result = normalizeList(field);

    if (result.length > 0) {
      return result;
    }
  }

  return [];
};

const getSkillsFromTechnician = (technician) => {
  const fields = [
    technician?.nameSkillTechnician,
    technician?.name_skill_technician,
    technician?.skillTechnician,
    technician?.skill_technician,
    technician?.skills,
    technician?.skillList,
    technician?.skill_list,
    technician?.listSkill,
    technician?.list_skill,
    technician?.technicianSkills,
    technician?.technician_skills,
  ];

  for (const field of fields) {
    const result = normalizeList(field);

    if (result.length > 0) {
      return result;
    }
  }

  return [];
};

export {
  getName,
  normalizeList,
  getServicesFromTechnician,
  getSkillsFromTechnician,
};
