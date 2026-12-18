package com.example.bookingapp.API;

import com.example.bookingapp.Config.VnPayConfig;
import com.example.bookingapp.Entity.TechnicianEntity;
import com.example.bookingapp.Models.DTO.*;
import com.example.bookingapp.Models.Request.*;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Services.*;
import com.example.bookingapp.Utils.RandomIdUtils;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.UnsupportedEncodingException;
import java.math.BigDecimal;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.time.LocalDateTime;
import java.util.*;

@RestController
public class TechnicianApi {
    @Autowired
    TechnicianService technicianService;
    @Autowired
    RepairRequestService repairRequestService;
    @Autowired
    StatisticService statisticService;
    @Autowired
    MailService mailService;
    @Autowired
    UserService userService;

    @GetMapping(value = "/api/all/technician/")
    public ResponseEntity<DataDTO> getAll(@RequestParam(name = "pageNo", defaultValue = "1") Integer pageNo) {
        Page<TechnicicanDTO> technicicanDTOS = technicianService.getAll(pageNo);
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setTotal_page(technicicanDTOS.getTotalPages());
        dataDTO.setCurrent_page(pageNo);
        dataDTO.setData(technicicanDTOS.getContent());
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @GetMapping(value = "/api/technician/profile/id={id_technician}")
    public ResponseEntity<Object> getProfile(@PathVariable String id_technician) {
        Object result = technicianService.getById(id_technician);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setData(result);
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @GetMapping(value = "/api/technician/searchlocation")
    public ResponseEntity<DataDTO> getAll(@RequestParam(name = "pageNo", defaultValue = "1") Integer pageNo, @RequestBody SearchByLocationRequest searchByLocationRequest) {
        Page<TechnicicanDTO> technicicanDTOS = technicianService.searchTechnicianByLocation(pageNo, searchByLocationRequest);
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setTotal_page(technicicanDTOS.getTotalPages());
        dataDTO.setCurrent_page(pageNo);
        dataDTO.setData(technicicanDTOS.getContent());
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @GetMapping(value = "/api/outstanding/technician/")
    public ResponseEntity<DataDTO> getOutstandingTechnicians() {
        List<TechnicicanDTO> technicicanDTOS = technicianService.getOutstandingTechnicians();
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setData(technicicanDTOS);
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @GetMapping(value = "/api/technician/id={id_technician}")
    public ResponseEntity<Object> getById(@PathVariable String id_technician) {
        Object result = technicianService.getById(id_technician);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setData(result);
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @GetMapping(value = "/api/detail-technician/id={id_technician}")
    public ResponseEntity<Object> detailTechnicianForCustomer(@PathVariable String id_technician) {
        Object result = technicianService.getById(id_technician);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setData(result);
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @GetMapping(value = "/api/technician/searchName/")
    public ResponseEntity<DataDTO> searchByName(@RequestParam(value = "name_technician") String name_technician,
                                                @RequestParam(value = "pageNo", defaultValue = "1") Integer pageNo) {
        Page<TechnicicanDTO> technicicanDTOS = technicianService.searchTechnicianByName(pageNo, name_technician);
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setTotal_page(technicicanDTOS.getTotalPages());
        dataDTO.setCurrent_page(pageNo);
        dataDTO.setData(technicicanDTOS.getContent());
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @GetMapping(value = "/api/technician/searchService/")
    public ResponseEntity<Object> searchByService(@RequestParam(value = "id_service") String id_service,
                                                  @RequestParam(value = "pageNo", defaultValue = "1") Integer pageNo) {
        Page<TechnicicanDTO> technicicanDTOS = technicianService.searchTechnicianByService(pageNo, id_service);
        if (technicicanDTOS == null) {
            ErrorDTO errorDTO = new ErrorDTO();
            errorDTO.setMessage("Can not found service");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return new ResponseEntity<>(errorDTO, HttpStatus.NOT_FOUND);
        }
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setTotal_page(technicicanDTOS.getTotalPages());
        dataDTO.setCurrent_page(pageNo);
        dataDTO.setData(technicicanDTOS.getContent());
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @PutMapping(value = "/api/technician/profile/")
    public ResponseEntity<Object> updateProfile(@RequestBody TechnicianProfileRequest technicianProfileRequest) {
        Object result = technicianService.updateProfile(technicianProfileRequest);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PutMapping(value = "/api/technician/profile/avatar/")
    public ResponseEntity<Object> updateAvatar(@ModelAttribute AvatarRequest avatarRequest) {
        Object result = technicianService.updateAvatar(avatarRequest);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PutMapping(value = "/api/technician/profile/skill/")
    public ResponseEntity<Object> addSkill(@RequestBody SkillTechnicianRequest skillTechnicianRequest) {
        Object result = technicianService.addSkill(skillTechnicianRequest);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @GetMapping(value = "/api/technician/profile/skill/id={id_user}")
    public ResponseEntity<Object> getSkill(@PathVariable String id_user) {
        List<SkillDTO> skillDTOS = technicianService.getSkill(id_user);
        if (skillDTOS == null) {
            ErrorDTO errorDTO = new ErrorDTO();
            errorDTO.setMessage("Can not found technician");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return new ResponseEntity<>(errorDTO, HttpStatus.NOT_FOUND);
        }
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setData(skillDTOS);
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @DeleteMapping(value = "/api/technician/profile/skill/")
    public ResponseEntity<Object> deleteSkill(@RequestBody SkillTechnicianRequest skillTechnicianRequest) {
        Object result = technicianService.deleteSkillOfTechnician(skillTechnicianRequest);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PostMapping(value = "/api/technician/profile/location/")
    public ResponseEntity<Object> addLocation(@RequestBody LocationTechnicianRequest locationTechnicianRequest) {
        Object result = technicianService.addLocation(locationTechnicianRequest);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @GetMapping(value = "/api/technician/profile/location/id={id_user}")
    public ResponseEntity<Object> getLocation(@PathVariable String id_user) {
        List<LocationDTO> locationDTOS = technicianService.getLocation(id_user);
        if (locationDTOS == null) {
            ErrorDTO errorDTO = new ErrorDTO();
            errorDTO.setMessage("Can not found technician");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return new ResponseEntity<>(errorDTO, HttpStatus.NOT_FOUND);
        }
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setData(locationDTOS);
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @DeleteMapping(value = "/api/technician/profile/location/")
    public ResponseEntity<Object> deleteLocation(@RequestBody LocationTechnicianRequest locationTechnicianRequest) {
        Object result = technicianService.deleteLocationOfTechnician(locationTechnicianRequest);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @GetMapping(value = "/api/technician/request/id_tech={id_tech}")
    public ResponseEntity<Object> getRequestByStatus(@PathVariable String id_tech, @RequestParam(name = "pageNo", defaultValue = "1") Integer pageNo) {
        ErrorDTO errorDTO = new ErrorDTO();
        Page<RepairRequestDTO> repairRequestDTOS = repairRequestService.getByTechnician(pageNo, id_tech);
        if (repairRequestDTOS == null) {
            errorDTO.setMessage("Can not found status or technician");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return new ResponseEntity<>(errorDTO, HttpStatus.NOT_FOUND);
        }
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("Success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setCurrent_page(pageNo);
        dataDTO.setTotal_page(repairRequestDTOS.getTotalPages());
        dataDTO.setData(repairRequestDTOS.getContent());
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @PutMapping(value = "/api/technician/accept-request/")
    public ResponseEntity<Object> acceptRequest(@RequestBody AcceptRequest acceptRequest) {
        Object result = repairRequestService.acceptRequest(acceptRequest);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PutMapping(value = "/api/technician/refuse-request/")
    public ResponseEntity<Object> refuseRequest(@RequestBody AcceptRequest acceptRequest) {
        Object result = repairRequestService.refuseRequest(acceptRequest.getId_technician(), acceptRequest.getId_request());
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @DeleteMapping("/api/admin/technician/id={id_technician}")
    public ResponseEntity<Object> deleteTechnician(@PathVariable String id_technician) {
        Object result = technicianService.deleteTechnician(id_technician);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PutMapping(value = "/api/technician/profile/service/")
    public ResponseEntity<Object> addService(@RequestBody ServiceTechnicianRequest serviceTechnicianRequest) {
        Object result = technicianService.addService(serviceTechnicianRequest);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @GetMapping(value = "/api/technician/profile/service/id={id_user}")
    public ResponseEntity<Object> getService(@PathVariable String id_user) {
        List<ServiceDTO> serviceDTOS = technicianService.getServices(id_user);
        if (serviceDTOS == null) {
            ErrorDTO errorDTO = new ErrorDTO();
            errorDTO.setMessage("Can not found technician");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return new ResponseEntity<>(errorDTO, HttpStatus.NOT_FOUND);
        }
        DataDTO dataDTO = new DataDTO();
        dataDTO.setMessage("success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setData(serviceDTOS);
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @DeleteMapping(value = "/api/technician/profile/service/")
    public ResponseEntity<Object> deleteService(@RequestBody ServiceTechnicianRequest serviceTechnicianRequest) {
        Object result = technicianService.deleteServiceOfTechnician(serviceTechnicianRequest);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PostMapping(value = "/api/admin/register/technician/")
    public ResponseEntity<Object> RegisterForTechnician(@RequestBody RegisterTechnicianRequest registerTechnicianRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        try {
            //random password
            String password = RandomIdUtils.generateRandomPassword(5);
            registerTechnicianRequest.setPassword(password);
            Object result = userService.registerForTechnician(registerTechnicianRequest);

            if (result instanceof ErrorDTO) {
                return new ResponseEntity<>(result, HttpStatus.BAD_REQUEST);
            }

            String fullName = registerTechnicianRequest.getFull_name();
            String email = registerTechnicianRequest.getEmail();

            String emailContent = String.format("""
                            <!DOCTYPE html>
                            <html lang="vi">
                            <head>
                                <meta charset="UTF-8">
                                <meta name="viewport"
                                      content="width=device-width, initial-scale=1.0">
                            </head>
                            
                            <body style="margin:0;padding:0;
                                         background-color:#f1f5f9;
                                         font-family:Arial,Helvetica,sans-serif;">
                            
                                <table width="100%%" cellpadding="0" cellspacing="0"
                                       role="presentation"
                                       style="background-color:#f1f5f9;">
                            
                                    <tr>
                                        <td align="center" style="padding:16px 8px;">
                            
                                            <table width="100%%" cellpadding="0" cellspacing="0"
                                                   role="presentation"
                                                   style="max-width:600px;
                                                          background-color:#ffffff;
                                                          border:1px solid #e2e8f0;">
                            
                                                <!-- HEADER -->
                                                <tr>
                                                    <td align="center" bgcolor="#ea580c"
                                                        style="padding:28px 15px;color:#ffffff;">
                            
                                                        <strong style="font-size:30px;
                                                                       letter-spacing:2px;">
                                                            KINGTECH
                                                        </strong>
                            
                                                        <br>
                            
                                                        <span style="font-size:12px;
                                                                     color:#ffedd5;">
                                                            DỊCH VỤ SỬA CHỮA TẠI NHÀ
                                                        </span>
                            
                                                    </td>
                                                </tr>
                            
                                                <!-- TITLE -->
                                                <tr>
                                                    <td align="center"
                                                        style="padding:28px 20px 10px;">
                            
                                                        <h2 style="margin:0;
                                                                   font-size:24px;
                                                                   color:#1e293b;">
                                                            Cấp tài khoản kỹ thuật viên
                                                        </h2>
                            
                                                        <p style="margin:8px 0 0;
                                                                  font-size:14px;
                                                                  color:#64748b;">
                                                            Chào mừng bạn đến với đội ngũ KingTech
                                                        </p>
                            
                                                    </td>
                                                </tr>
                            
                                                <!-- CONTENT -->
                                                <tr>
                                                    <td style="padding:20px;
                                                               font-size:15px;
                                                               line-height:1.7;
                                                               color:#334155;">
                            
                                                        <p style="margin-top:0;">
                                                            <strong>
                                                                Xin chào %s,
                                                            </strong>
                                                        </p>
                            
                                                        <p>
                                                            Tài khoản kỹ thuật viên của bạn
                                                            đã được tạo thành công trên
                                                            hệ thống KingTech.
                                                        </p>
                            
                                                        <p>
                                                            Bạn có thể sử dụng thông tin
                                                            đăng nhập bên dưới để truy cập
                                                            vào hệ thống.
                                                        </p>
                            
                                                        <!-- ACCOUNT INFORMATION -->
                                                        <table width="100%%" cellpadding="0"
                                                               cellspacing="0"
                                                               role="presentation"
                                                               style="margin:24px 0;
                                                                      background-color:#f8fafc;
                                                                      border:1px solid #e2e8f0;
                                                                      border-radius:12px;">
                            
                                                            <tr>
                                                                <td style="padding:20px;">
                            
                                                                    <strong style="font-size:14px;
                                                                                   color:#475569;">
                                                                        THÔNG TIN ĐĂNG NHẬP
                                                                    </strong>
                            
                                                                    <hr style="border:0;
                                                                               border-top:1px solid #e2e8f0;
                                                                               margin:15px 0;">
                            
                                                                    <p style="margin:0;
                                                                              font-size:13px;
                                                                              color:#64748b;">
                                                                        Địa chỉ email
                                                                    </p>
                            
                                                                    <p style="margin:4px 0 16px;
                                                                              font-size:15px;
                                                                              font-weight:bold;
                                                                              color:#1e293b;
                                                                              word-break:break-word;">
                                                                        %s
                                                                    </p>
                            
                                                                    <p style="margin:0;
                                                                              font-size:13px;
                                                                              color:#64748b;">
                                                                        Loại tài khoản
                                                                    </p>
                            
                                                                    <p style="margin:4px 0 20px;
                                                                              font-size:15px;
                                                                              font-weight:bold;
                                                                              color:#1e293b;">
                                                                        Kỹ thuật viên
                                                                    </p>
                            
                                                                    <!-- PASSWORD BOX -->
                                                                    <table width="100%%"
                                                                           cellpadding="0"
                                                                           cellspacing="0"
                                                                           role="presentation"
                                                                           style="background-color:#fff7ed;
                                                                                  border:1px solid #fdba74;
                                                                                  border-radius:8px;">
                            
                                                                        <tr>
                                                                            <td align="center"
                                                                                style="padding:22px 10px;">
                            
                                                                                <strong style="font-size:13px;
                                                                                               color:#c2410c;">
                                                                                    MẬT KHẨU TẠM THỜI
                                                                                </strong>
                            
                                                                                <p style="margin:12px 0 0;
                                                                                          font-size:26px;
                                                                                          font-weight:bold;
                                                                                          letter-spacing:2px;
                                                                                          color:#ea580c;
                                                                                          word-break:break-all;">
                                                                                    %s
                                                                                </p>
                            
                                                                            </td>
                                                                        </tr>
                            
                                                                    </table>
                            
                                                                </td>
                                                            </tr>
                            
                                                        </table>
                            
                                                        <!-- SECURITY WARNING -->
                                                        <table width="100%%" cellpadding="0"
                                                               cellspacing="0"
                                                               role="presentation"
                                                               style="background-color:#fef2f2;
                                                                      border:1px solid #fecaca;
                                                                      border-left:4px solid #dc2626;">
                            
                                                            <tr>
                                                                <td style="padding:15px;">
                            
                                                                    <strong style="color:#b91c1c;
                                                                                   font-size:14px;">
                                                                        LƯU Ý BẢO MẬT
                                                                    </strong>
                            
                                                                    <p style="margin:8px 0;
                                                                              font-size:14px;
                                                                              color:#991b1b;">
                                                                        Vui lòng thay đổi mật khẩu
                                                                        ngay sau lần đăng nhập đầu tiên
                                                                        để đảm bảo an toàn tài khoản.
                                                                    </p>
                            
                                                                    <p style="margin:8px 0 0;
                                                                              font-size:14px;
                                                                              color:#991b1b;">
                                                                        Không chia sẻ mật khẩu hoặc
                                                                        thông tin đăng nhập cho bất kỳ ai,
                                                                        kể cả nhân viên KingTech.
                                                                    </p>
                            
                                                                </td>
                                                            </tr>
                            
                                                        </table>
                            
                                                        <p style="margin-top:24px;">
                                                            Nếu bạn gặp khó khăn trong quá trình
                                                            đăng nhập hoặc sử dụng hệ thống,
                                                            vui lòng liên hệ bộ phận hỗ trợ
                                                            kỹ thuật viên KingTech.
                                                        </p>
                            
                                                        <p>
                                                            KingTech rất hân hạnh được đồng hành
                                                            cùng bạn trong việc mang đến những
                                                            dịch vụ sửa chữa chất lượng,
                                                            uy tín và chuyên nghiệp cho khách hàng.
                                                        </p>
                            
                                                        <p>
                                                            Chúc bạn có những trải nghiệm tốt đẹp
                                                            và thành công khi đồng hành cùng KingTech!
                                                        </p>
                            
                                                        <!-- SIGNATURE -->
                                                        <hr style="border:0;
                                                                   border-top:1px solid #e2e8f0;
                                                                   margin:24px 0 16px;">
                            
                                                        <p style="margin:0;">
                                                            Trân trọng,
                                                        </p>
                            
                                                        <strong style="color:#1e293b;">
                                                            Bộ phận Hỗ trợ kỹ thuật viên
                                                        </strong>
                            
                                                        <br>
                            
                                                        <strong style="font-size:20px;
                                                                       color:#ea580c;">
                                                            KINGTECH
                                                        </strong>
                            
                                                    </td>
                                                </tr>
                            
                                                <!-- FOOTER -->
                                                <tr>
                                                    <td align="center"
                                                        bgcolor="#f8fafc"
                                                        style="padding:20px 12px;
                                                               border-top:1px solid #e2e8f0;">
                            
                                                        <strong style="font-size:12px;
                                                                       color:#475569;">
                                                            KINGTECH - Tận tâm trong từng dịch vụ
                                                        </strong>
                            
                                                        <p style="margin:8px 0 0;
                                                                  font-size:11px;
                                                                  color:#64748b;">
                                                            Đây là email tự động.
                                                            Vui lòng không trả lời email này.
                                                        </p>
                            
                                                    </td>
                                                </tr>
                            
                                            </table>
                            
                                        </td>
                                    </tr>
                            
                                </table>
                            
                            </body>
                            </html>
                            """,
                    escapeHtml(fullName),
                    escapeHtml(email),
                    escapeHtml(password)
            );

// Nội dung văn bản dự phòng
            String plainText = String.format("""
                            KINGTECH - CẤP TÀI KHOẢN KỸ THUẬT VIÊN
                            
                            Xin chào %s,
                            
                            Tài khoản kỹ thuật viên của bạn đã được tạo
                            thành công trên hệ thống KingTech.
                            
                            THÔNG TIN ĐĂNG NHẬP
                            
                            Email: %s
                            Loại tài khoản: Kỹ thuật viên
                            Mật khẩu tạm thời: %s
                            
                            
                            LƯU Ý BẢO MẬT:
                            
                            Vui lòng thay đổi mật khẩu ngay sau lần
                            đăng nhập đầu tiên để đảm bảo an toàn tài khoản.
                            
                            Không chia sẻ thông tin đăng nhập cho bất kỳ ai,
                            kể cả nhân viên KingTech.
                            
                            Nếu gặp khó khăn trong quá trình đăng nhập,
                            vui lòng liên hệ bộ phận hỗ trợ kỹ thuật viên.
                            
                            Chúc bạn thành công khi đồng hành cùng KingTech!
                            
                            Trân trọng,
                            Bộ phận Hỗ trợ kỹ thuật viên
                            KINGTECH
                            """,
                    fullName,
                    email,
                    password
            );

// Gửi email HTML
            mailService.sendHtmlEmail(
                    email,
                    "[KingTech] Thông tin tài khoản kỹ thuật viên",
                    plainText,
                    emailContent
            );
            messageResponse.setMessage("Password has been sent to email");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return new ResponseEntity<>(messageResponse, HttpStatus.OK);
        } catch (Exception ex) {
            errorDTO.setMessage("Server error");
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
        }
    }

    private String escapeHtml(String content) {
        if (content == null) return "";
        return content.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;")
                .replace("\r\n", "\n").replace("\r", "\n").replace("\n", "<br>");
    }

    @PostMapping(value = "/api/technician/payment/pay")
    public ResponseEntity<Object> payDebt(@RequestBody PaymentDebtByKingTechPayRequest paymentDebtByKingTechPayRequest) {
        Object result = technicianService.paymentDebt(paymentDebtByKingTechPayRequest);
        String deepLink;
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }

        if (result instanceof MessageResponse) {
            if (((MessageResponse) result).getHttpStatus().equals(HttpStatus.OK)) {
                deepLink = "kingtech://payment-debt/success";
            } else {
                deepLink = "kingtech://payment-debt/failed";
            }
        }

        return new ResponseEntity<>(result, ((MessageResponse) result).getHttpStatus());
    }

    @PostMapping("/api/technician/payment/debt/")
    public String PaymentDebt(
            @RequestBody PaymentDebtRequest paymentDebtRequest
    ) throws UnsupportedEncodingException {

        String vnp_Version = "2.1.0";
        String vnp_Command = "pay";

        Double amount;
        long vnpAmount;

        try {
            amount = (double) paymentDebtRequest.getAmount();

            if (!Double.isFinite(amount)
                    || amount <= 0
                    || amount % 1 != 0) {

                throw new ArithmeticException();
            }

            // VNPay yêu cầu số tiền nhân 100
            vnpAmount = BigDecimal.valueOf(amount)
                    .multiply(BigDecimal.valueOf(100))
                    .longValueExact();

        } catch (ArithmeticException
                 | NumberFormatException
                 | NullPointerException e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số tiền thanh toán không hợp lệ"
            );
        }

        String bankCode = paymentDebtRequest.getBank();

        String idTechnician = paymentDebtRequest.getId_technician();

        String idPayment = paymentDebtRequest.getIdMethod();

        // Kiểm tra ID kỹ thuật viên
        if (idTechnician == null || idTechnician.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thiếu ID kỹ thuật viên"
            );
        }

        // Kiểm tra ID phương thức thanh toán
        if (idPayment == null || idPayment.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thiếu ID phương thức thanh toán"
            );
        }

        // Mã giao dịch
        String vnp_TxnRef = idTechnician
                + "_"
                + idPayment
                + "_"
                + System.currentTimeMillis();

        String vnp_IpAddr = "127.0.0.1";

        String vnp_TmnCode = VnPayConfig.vnp_TmnCode;

        Map<String, String> vnp_Params = new HashMap<>();

        vnp_Params.put("vnp_Version", vnp_Version);
        vnp_Params.put("vnp_Command", vnp_Command);
        vnp_Params.put("vnp_TmnCode", vnp_TmnCode);

        // Gửi số tiền dạng số nguyên, đã nhân 100
        vnp_Params.put("vnp_Amount", String.valueOf(vnpAmount));

        vnp_Params.put("vnp_CurrCode", "VND");

        if (bankCode != null && !bankCode.isBlank()) {
            vnp_Params.put("vnp_BankCode", bankCode);
        }

        vnp_Params.put("vnp_TxnRef", vnp_TxnRef);

        vnp_Params.put(
                "vnp_OrderInfo",
                "Thanh toan cong no ky thuat vien"
        );

        vnp_Params.put("vnp_OrderType", "other");
        vnp_Params.put("vnp_Locale", "vn");

        // NHẬN DIỆN MOBILE / WEB

        String userAgent = paymentDebtRequest.getUserAgent();

        boolean isMobile = userAgent != null
                && userAgent.toLowerCase(Locale.ROOT)
                .contains("mobile");

        String returnUrl;

        if (isMobile) {

            returnUrl =
                    "http://10.0.2.2:8082/api/payment-info/debt/app/";

        } else {

            returnUrl =
                    "http://localhost:8082/api/payment-info/debt/web/";
        }

        vnp_Params.put("vnp_ReturnUrl", returnUrl);
        vnp_Params.put("vnp_IpAddr", vnp_IpAddr);

        // THỜI GIAN GIAO DỊCH

        TimeZone timeZone =
                TimeZone.getTimeZone("Asia/Ho_Chi_Minh");

        Calendar cld = Calendar.getInstance(timeZone);

        SimpleDateFormat formatter =
                new SimpleDateFormat("yyyyMMddHHmmss");

        formatter.setTimeZone(timeZone);

        String vnp_CreateDate = formatter.format(cld.getTime());

        vnp_Params.put("vnp_CreateDate", vnp_CreateDate);

        // Giao dịch hết hạn sau 15 phút
        cld.add(Calendar.MINUTE, 15);

        String vnp_ExpireDate = formatter.format(cld.getTime());

        vnp_Params.put("vnp_ExpireDate", vnp_ExpireDate);

        // SẮP XẾP VÀ MÃ HÓA THAM SỐ

        List<String> fieldNames =
                new ArrayList<>(vnp_Params.keySet());

        Collections.sort(fieldNames);

        StringBuilder hashData = new StringBuilder();

        StringBuilder query = new StringBuilder();

        for (String fieldName : fieldNames) {

            String fieldValue = vnp_Params.get(fieldName);

            if (fieldValue == null || fieldValue.isEmpty()) {
                continue;
            }

            String encodedField = URLEncoder.encode(
                    fieldName,
                    StandardCharsets.UTF_8.toString()
            );

            String encodedValue = URLEncoder.encode(
                    fieldValue,
                    StandardCharsets.UTF_8.toString()
            );

            if (hashData.length() > 0) {
                hashData.append("&");
                query.append("&");
            }

            hashData.append(encodedField)
                    .append("=")
                    .append(encodedValue);

            query.append(encodedField)
                    .append("=")
                    .append(encodedValue);
        }

        // TẠO CHỮ KÝ VNPAY

        String vnp_SecureHash = VnPayConfig.hmacSHA512(
                VnPayConfig.secretKey,
                hashData.toString()
        );

        query.append("&vnp_SecureHash=")
                .append(vnp_SecureHash);

        // Trả về URL thanh toán
        return VnPayConfig.vnp_PayUrl + "?" + query;
    }

    private boolean processDebtPayment(
            Map<String, String> params
    ) {
        try {

            System.out.println("========== VNPAY DEBT CALLBACK ==========");

            // Kiểm tra chữ ký VNPAY
            Map<String, String> fields = new HashMap<>(params);

            String secureHash = fields.remove("vnp_SecureHash");

            fields.remove("vnp_SecureHashType");

            String calculatedHash = VnPayConfig.hashAllFields(fields);

            if (secureHash == null ||
                    !secureHash.equalsIgnoreCase(calculatedHash)) {

                System.out.println("[VNPAY] ERROR: Sai chu ky");

                return false;
            }

            System.out.println("[VNPAY] Chu ky hop le");

            // Kiểm tra mã Merchant
            if (!VnPayConfig.vnp_TmnCode.equals(
                    params.get("vnp_TmnCode"))) {

                System.out.println("[VNPAY] ERROR: Sai ma Merchant");

                return false;
            }

            System.out.println("[VNPAY] Merchant hop le");

            // Kiểm tra kết quả giao dịch
            String responseCode = params.get("vnp_ResponseCode");

            String transactionStatus =
                    params.get("vnp_TransactionStatus");

            System.out.println("[VNPAY] ResponseCode: " + responseCode);
            System.out.println("[VNPAY] TransactionStatus: " + transactionStatus);

            if (!"00".equals(responseCode)
                    || !"00".equals(transactionStatus)) {

                System.out.println("[VNPAY] ERROR: Thanh toan that bai");

                return false;
            }

            // Lấy mã giao dịch
            String txnRef = params.get("vnp_TxnRef");

            if (txnRef == null || txnRef.isBlank()) {

                System.out.println("[VNPAY] ERROR: Thieu TxnRef");

                return false;
            }

            String[] parts = txnRef.split("_");

            if (parts.length != 3) {

                System.out.println("[VNPAY] ERROR: TxnRef sai dinh dang");

                return false;
            }

            // Mã kỹ thuật viên
            String idTechnician = parts[0];

            // Mã phương thức thanh toán
            String idPayment = parts[1];

            if (idTechnician.isBlank() || idPayment.isBlank()) {

                System.out.println("[VNPAY] ERROR: ID khong hop le");

                return false;
            }

            System.out.println("[VNPAY] ID Technician: " + idTechnician);
            System.out.println("[VNPAY] ID Payment: " + idPayment);

            // Lấy số tiền thanh toán
            long vnpAmount = Long.parseLong(
                    params.get("vnp_Amount")
            );

            if (vnpAmount <= 0 || vnpAmount % 100 != 0) {

                System.out.println("[VNPAY] ERROR: So tien khong hop le");

                return false;
            }

            Double amount = (double) (vnpAmount / 100);

            System.out.println("[VNPAY] VNP Amount: " + vnpAmount);
            System.out.println("[VNPAY] Amount: " + amount);

            // Cập nhật công nợ kỹ thuật viên
            System.out.println("[VNPAY] Bat dau cap nhat cong no");

            Object result = technicianService.updateDebtForTechnician(
                    idTechnician,
                    amount,
                    idPayment
            );

            if (result instanceof ErrorDTO errorDTO) {

                System.out.println(
                        "[VNPAY] ERROR SERVICE: " + errorDTO.getMessage()
                );

                return false;
            }

            if (result == null) {

                System.out.println("[VNPAY] ERROR: Result is null");

                return false;
            }

            System.out.println("[VNPAY] Cap nhat cong no thanh cong");

            System.out.println("=========================================");

            return true;

        } catch (Exception e) {

            System.out.println("[VNPAY] EXCEPTION: " + e.getMessage());

            e.printStackTrace();

            return false;
        }
    }

    @GetMapping("/api/payment-info/debt/app/")
    public ResponseEntity<String> paymentInfoDebtApp(
            @RequestParam Map<String, String> params
    ) {

        boolean success = processDebtPayment(params);

        String deepLink;

        if (success) {
            deepLink = "kingtech://payment-debt/success";
        } else {
            deepLink = "kingtech://payment-debt/failed";
        }

        return ResponseEntity
                .status(HttpStatus.FOUND)
                .location(URI.create(deepLink))
                .build();
    }

    @GetMapping("/api/payment-info/debt/web/")
    public void paymentInfoDebtWeb(
            @RequestParam Map<String, String> params,
            HttpServletResponse response
    ) throws IOException {

        boolean success = processDebtPayment(params);

        if (success) {

            response.sendRedirect(
                    "http://localhost:8080/technician/home?payment=success"
            );

            return;
        }

        response.sendRedirect(
                "http://localhost:8080/technician/home?payment=failed"
        );
    }

    @GetMapping(value = "/api/technician/statistic/request/idTechnician={id}")
    public ResponseEntity<Object> statisticRequestCurrentMonth(@PathVariable String id) {
        Object result = technicianService.StatisticRequestCurrentMonth(id);
        if (result instanceof MessageResponse) {
            return new ResponseEntity<>(result, ((MessageResponse) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @GetMapping(value = "/api/technician/statistic/revenue/idTechnician={id}")
    public ResponseEntity<Object> statisticRevenueCurrentMonth(@PathVariable String id) {
        Object result = technicianService.StatisticRevenueCurrentMonth(id);
        if (result instanceof MessageResponse) {
            return new ResponseEntity<>(result, ((MessageResponse) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PostMapping(value = "/api/technician/statistic/revenue/")
    public ResponseEntity<Object> statisticRevenue(@RequestBody StatisticTechnicianRequest statisticTechnicianRequest) {
        Object result = technicianService.StatisticRevenue(statisticTechnicianRequest);
        if (result instanceof MessageResponse) {
            return new ResponseEntity<>(result, ((MessageResponse) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PostMapping(value = "/api/technician/statistic/request/")
    public ResponseEntity<Object> statisticRequest(@RequestBody StatisticTechnicianRequest statisticTechnicianRequest) {
        Object result = technicianService.StatisticRequest(statisticTechnicianRequest);
        if (result instanceof MessageResponse) {
            return new ResponseEntity<>(result, ((MessageResponse) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PutMapping(value = "/api/admin/level")
    public ResponseEntity<Object> updateLevelTechnician() {
        MessageResponse messageResponse = technicianService.updateLevel();
        return new ResponseEntity<>(messageResponse, HttpStatus.OK);
    }

    @PostMapping("/api/technician/lat-long")
    public ResponseEntity<?> updateLocation(
            @RequestBody TechnicianLocationRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        technicianService.updateLocationTechnician(request, userDetails);
        return ResponseEntity.ok("Cập nhật vị trí thành công");
    }

    @GetMapping("/api/admin/debt")
    public ResponseEntity<Object> getDebt(@RequestParam(defaultValue = "1", name = "pageNo") Integer pageNo) {
        DataDTO dataDTO = new DataDTO();
        Page<DebtTechnicianDTO> debtTechnicianDTOS = technicianService.getDebtTechnicians(pageNo);
        dataDTO.setData(debtTechnicianDTOS.getContent());
        dataDTO.setMessage("Success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setTotal_page(debtTechnicianDTOS.getTotalPages());
        dataDTO.setCurrent_page(debtTechnicianDTOS.getNumber());
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @PostMapping(value = "/api/admin/sendNotification/debt/id={id}")
    public ResponseEntity<Object> sendNotificationDebt(@PathVariable String id) {
        Object result = technicianService.sendNotificationTechnicianDebt(id);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }
}
