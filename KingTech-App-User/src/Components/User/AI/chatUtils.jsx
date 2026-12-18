export const getAIReply = (message) => {
  const text = message.toLowerCase();

  if (text.includes("thợ") || text.includes("sửa chữa")) {
    return "KINGTECH có thể hỗ trợ bạn tìm kiếm kỹ thuật viên phù hợp với nhu cầu sửa chữa. Bạn hãy cho mình biết thiết bị cần sửa và khu vực của bạn nhé!";
  }

  if (text.includes("đặt lịch") || text.includes("lịch sửa")) {
    return "Để đặt lịch sửa chữa, bạn có thể vào mục Đặt lịch trên ứng dụng KINGTECH. Hãy chọn dịch vụ, thời gian phù hợp và gửi yêu cầu để được hỗ trợ nhé!";
  }

  if (text.includes("tư vấn") || text.includes("thiết bị")) {
    return "Mình sẵn sàng hỗ trợ tư vấn thiết bị gia dụng. Bạn đang quan tâm đến thiết bị nào? Hãy cho mình biết tên sản phẩm hoặc vấn đề bạn đang gặp phải nhé!";
  }

  if (text.includes("xin chào") || text.includes("hello")) {
    return "Xin chào! Mình là trợ lý AI KINGTECH. Rất vui được hỗ trợ bạn hôm nay. Bạn cần mình giúp gì nào?";
  }

  return "Cảm ơn bạn đã liên hệ KINGTECH! Mình đã nhận được câu hỏi của bạn. Bạn có thể cung cấp thêm thông tin để mình hỗ trợ chính xác hơn nhé!";
};

export const getTime = () =>
  new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });

export const getDate = (date) =>
  new Date(date).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
