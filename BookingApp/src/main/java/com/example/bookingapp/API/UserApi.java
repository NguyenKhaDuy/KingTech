package com.example.bookingapp.API;

import com.example.bookingapp.Entity.*;
import com.example.bookingapp.Models.DTO.*;
import com.example.bookingapp.Models.Request.*;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Repository.CustomerRepository;
import com.example.bookingapp.Repository.RoleRepository;
import com.example.bookingapp.Repository.UserRepository;
import com.example.bookingapp.Repository.WalletRepository;
import com.example.bookingapp.Services.*;
import com.example.bookingapp.Utils.ConvertByteToBase64;
import com.example.bookingapp.Utils.JwtTokenUtils;
import com.example.bookingapp.Utils.RandomIdUtils;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.io.InputStream;
import java.net.URL;
import java.net.URLConnection;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;

@RestController
public class UserApi {
    //test git
    @Autowired
    UserService userService;
    @Autowired
    OtpVerificationService otpVerificationService;
    @Autowired
    StatusService statusService;
    @Autowired
    MailService mailService;
    @Autowired
    CustomerService customerService;
    @Autowired
    JwtTokenUtils jwtTokenUtils;
    @Autowired
    CustomerRepository customerRepository;
    @Autowired
    UserRepository userRepository;
    @Autowired
    TechnicianService technicianService;
    @Value("${GOOGLE_CLIENT_ID}")
    private String googleClientId;
    @Autowired
    RefreshTokenService refreshTokenService;

    private Object object = null;
    @Autowired
    private RoleRepository roleRepository;
    @Autowired
    WalletRepository walletRepository;

    @GetMapping("/api/me/")
    public ResponseEntity<?> getCurrentUser(
            @CookieValue(
                    value = "token",
                    required = false
            ) String cookieToken,

            @RequestHeader(
                    value = HttpHeaders.AUTHORIZATION,
                    required = false
            ) String authorization
    ) {
        String token = cookieToken;

        // Ưu tiên Access Token từ Authorization Header
        if (authorization != null
                && authorization.startsWith("Bearer ")) {

            token = authorization.substring(7);
        }

        // Không có Access Token
        if (token == null || token.isBlank()) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message", "Access token is missing"
                    ));
        }

        try {
            String email = jwtTokenUtils.getUsernameFromJWT(token);

            UserEntity user = userRepository.findByEmail(email);

            if (user == null) {
                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(
                                "message", "User not found"
                        ));
            }

            if (!jwtTokenUtils.validateToken(token, user)) {
                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(
                                "message", "Invalid access token"
                        ));
            }

            LoginDTO loginDTO = new LoginDTO();

            loginDTO.setMessage("Login success");
            loginDTO.setToken(token);
            loginDTO.setId_user(user.getId_user());
            loginDTO.setFull_name(user.getFull_name());

            loginDTO.setAvatarBase64(
                    ConvertByteToBase64.toBase64(user.getAvatar())
            );

            for (RoleEntity roleEntity : user.getRoleEntities()) {
                loginDTO.getRoles().add(roleEntity.getRoleName());
            }

            loginDTO.setHttpStatus(HttpStatus.OK);

            return ResponseEntity.ok(loginDTO);

        } catch (ExpiredJwtException e) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message", "Access token expired"
                    ));

        } catch (JwtException | IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message", "Invalid access token"
                    ));
        }
    }

    @PostMapping("/api/login/")
    public ResponseEntity<Object> Login(
            @RequestBody LoginRequest loginRequest,

            @RequestHeader(
                    value = "X-Client-Type",
                    required = false
            ) String clientType,

            HttpServletResponse response
    ) {
        Object result = userService.login(loginRequest);

        if (result instanceof ErrorDTO errorDTO) {
            return new ResponseEntity<>(
                    errorDTO,
                    errorDTO.getHttpStatus()
            );
        }

        LoginDTO loginDTO = (LoginDTO) result;

        // Mobile nhận token trực tiếp
        if ("mobile".equalsIgnoreCase(clientType)) {
            return ResponseEntity.ok(loginDTO);
        }

        // Web lưu token vào Cookie
        setTokenCookies(
                response,
                loginDTO.getToken(),
                loginDTO.getResfreshToken(),
                30L * 24 * 60 * 60
        );

        loginDTO.setResfreshToken(null);

        return ResponseEntity.ok(loginDTO);
    }

    private void setTokenCookies(
            HttpServletResponse response,
            String accessToken,
            String refreshToken,
            long refreshMaxAge
    ) {

        ResponseCookie accessCookie =
                ResponseCookie.from("token", accessToken)
                        .httpOnly(false)
                        .secure(false)
                        .sameSite("Lax")
                        .path("/")
                        .maxAge(15 * 60)
                        .build();

        ResponseCookie refreshCookie =
                ResponseCookie.from("refreshToken", refreshToken)
                        .httpOnly(true)
                        .secure(false)
                        .sameSite("Lax")
                        .path("/api/")
                        .maxAge(refreshMaxAge)
                        .build();

        response.addHeader(
                HttpHeaders.SET_COOKIE,
                accessCookie.toString()
        );

        response.addHeader(
                HttpHeaders.SET_COOKIE,
                refreshCookie.toString()
        );
    }

    @PostMapping("/api/refresh-token/")
    public ResponseEntity<?> refreshToken(
            @CookieValue(
                    value = "refreshToken",
                    required = false
            ) String cookieRefreshToken,

            @RequestBody(required = false)
            Map<String, String> body,

            HttpServletResponse response
    ) {
        try {
            String bodyRefreshToken = body != null
                    ? body.get("refreshToken")
                    : null;

            boolean isMobile = bodyRefreshToken != null
                    && !bodyRefreshToken.isBlank();

            String refreshToken = isMobile
                    ? bodyRefreshToken
                    : cookieRefreshToken;

            TokenPair tokenPair =
                    refreshTokenService.refresh(refreshToken);

            // Mobile trả token qua JSON
            if (isMobile) {
                return ResponseEntity.ok(
                        Map.of(
                                "message", "Refresh token success",
                                "token", tokenPair.getToken(),
                                "refreshToken", tokenPair.getRefreshToken()
                        )
                );
            }

            // Web cập nhật Cookie
            long remainingSeconds = Math.max(
                    0,
                    Duration.between(
                            LocalDateTime.now(),
                            tokenPair.getExpiresAt()
                    ).getSeconds()
            );

            setTokenCookies(
                    response,
                    tokenPair.getToken(),
                    tokenPair.getRefreshToken(),
                    remainingSeconds
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message", "Refresh token success",
                            "token", tokenPair.getToken()
                    )
            );

        } catch (ResponseStatusException e) {
            return ResponseEntity
                    .status(e.getStatusCode())
                    .body(Map.of(
                            "message",
                            e.getReason() != null
                                    ? e.getReason()
                                    : "Refresh token failed"
                    ));
        }
    }

    @PostMapping(value = "/api/register/")
    public ResponseEntity<Object> Register(@RequestBody RegisterCustomerRequest registerCustomerRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        try {
            //Random otp code
            String otpCode = String.format("%06d", new Random().nextInt(999999));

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
                                                            Xác thực đăng ký tài khoản
                                                        </h2>
                            
                                                        <p style="margin:8px 0 0;
                                                                  font-size:14px;
                                                                  color:#64748b;">
                                                            Chào mừng bạn đến với KingTech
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
                                                            Cảm ơn bạn đã lựa chọn KingTech
                                                            và đăng ký tài khoản trên hệ thống
                                                            dịch vụ sửa chữa tại nhà của chúng tôi.
                                                        </p>
                            
                                                        <p>
                                                            Vui lòng sử dụng mã xác thực bên dưới
                                                            để hoàn tất quá trình đăng ký tài khoản.
                                                        </p>
                            
                                                        <!-- OTP BOX -->
                                                        <table width="100%%" cellpadding="0"
                                                               cellspacing="0"
                                                               role="presentation"
                                                               style="margin:24px 0;
                                                                      background-color:#fff7ed;
                                                                      border:1px solid #fdba74;
                                                                      border-radius:12px;">
                            
                                                            <tr>
                                                                <td align="center"
                                                                    style="padding:24px 10px;">
                            
                                                                    <strong style="font-size:13px;
                                                                                   color:#c2410c;">
                                                                        MÃ XÁC THỰC OTP
                                                                    </strong>
                            
                                                                    <p style="margin:16px 0;
                                                                              font-size:36px;
                                                                              font-weight:bold;
                                                                              letter-spacing:6px;
                                                                              color:#ea580c;">
                                                                        %s
                                                                    </p>
                            
                                                                    <span style="font-size:13px;
                                                                                 color:#9a3412;">
                                                                        Có hiệu lực trong
                                                                        <strong>5 phút</strong>
                                                                    </span>
                            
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
                            
                                                                    <p style="margin:8px 0 0;
                                                                              font-size:14px;
                                                                              color:#991b1b;">
                                                                        Không chia sẻ mã OTP
                                                                        cho bất kỳ ai, kể cả
                                                                        nhân viên KingTech.
                                                                    </p>
                            
                                                                </td>
                                                            </tr>
                            
                                                        </table>
                            
                                                        <p style="margin-top:24px;">
                                                            Nếu bạn không thực hiện yêu cầu
                                                            đăng ký tài khoản này, vui lòng
                                                            bỏ qua email và không sử dụng mã OTP.
                                                        </p>
                            
                                                        <p>
                                                            KingTech rất hân hạnh được đồng hành
                                                            cùng bạn và mong muốn mang đến những
                                                            trải nghiệm dịch vụ tốt nhất.
                                                        </p>
                            
                                                        <!-- SIGNATURE -->
                                                        <hr style="border:0;
                                                                   border-top:1px solid #e2e8f0;
                                                                   margin:24px 0 16px;">
                            
                                                        <p style="margin:0;">
                                                            Trân trọng,
                                                        </p>
                            
                                                        <strong style="color:#1e293b;">
                                                            Bộ phận Chăm sóc khách hàng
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
                    escapeHtml(registerCustomerRequest.getFull_name()),
                    escapeHtml(String.valueOf(otpCode))
            );

// Nội dung văn bản dự phòng
            String plainText = String.format("""
                            KINGTECH - XÁC THỰC ĐĂNG KÝ TÀI KHOẢN
                            
                            Xin chào %s,
                            
                            Cảm ơn bạn đã đăng ký tài khoản KingTech.
                            
                            Vui lòng sử dụng mã xác thực bên dưới
                            để hoàn tất quá trình đăng ký.
                            
                            MÃ XÁC THỰC OTP: %s
                            
                            Mã OTP có hiệu lực trong 5 phút.
                            
                            LƯU Ý BẢO MẬT:
                            Không chia sẻ mã OTP cho bất kỳ ai,
                            kể cả nhân viên KingTech.
                            
                            Nếu bạn không thực hiện yêu cầu đăng ký này,
                            vui lòng bỏ qua email.
                            
                            Trân trọng,
                            Bộ phận Chăm sóc khách hàng
                            KINGTECH
                            """,
                    registerCustomerRequest.getFull_name(),
                    otpCode
            );

// Gửi email HTML
            mailService.sendHtmlEmail(
                    registerCustomerRequest.getEmail(),
                    "[KingTech] Mã xác thực đăng ký tài khoản",
                    plainText,
                    emailContent
            );
            //gán cho object biến toàn cục
            object = registerCustomerRequest;


            //Luu otp vao database
            OtpVerificationRequest otpVerificationRequest = new OtpVerificationRequest();
            otpVerificationRequest.setExpires_at(LocalDateTime.now().plusMinutes(5));
            otpVerificationRequest.setName_status("UNVERIFIED");
            otpVerificationRequest.setEmail(registerCustomerRequest.getEmail());
            //lấy ra id của user thông qua email khi đăng kí thành công
            otpVerificationRequest.setOtpCode(otpCode);
            otpVerificationRequest.setId_user(null);

            otpVerificationService.saveOtp(otpVerificationRequest);

            messageResponse.setMessage("OTP code has been sent to email");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return new ResponseEntity<>(messageResponse, HttpStatus.OK);
        } catch (Exception ex) {
            errorDTO.setMessage("Can not send otp code");
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping(value = "/api/verify-otp/")
    public ResponseEntity<Object> verifyOtp(@RequestBody Map<String, String> body) {
        OtpVerificationRequest otpVerificationRequest = new OtpVerificationRequest();
        ErrorDTO errorDTO = new ErrorDTO();
        String email = body.get("email");
        String type = body.get("type");
        //lấy otp từ người dùng truyền vào
        String otp = body.get("otp");
        //lấy từ database lên và lấy otp mới nhất
        OtpVerificationDTO otpVerificationDTO = otpVerificationService.getByEmail(email).get(0);
        String otpDatabse = otpVerificationDTO.getOtp_code();

        //kiểm tra hạn của otp
        if (!LocalDateTime.now().isBefore(otpVerificationDTO.getExpires_at())) {
            errorDTO.setMessage("OTP has expired, please resend a new OTP code.");
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            otpVerificationRequest.setName_status("EXPIRED");
            return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
        }
//        //so sánh otp người dùng gửi và otp của trên database đã lưu trước đó
        Object result = null;
        if (otpDatabse.equals(otp)) {

//            //Kiểm tra xem người dùng thực hiện cái nào thì cái đó sẽ khác null
//            if(registerTechnicianRequest != null){
//                email = registerTechnicianRequest.getEmail();
//                result = userService.registerForTechnician(registerTechnicianRequest);
//            }

            if (type.equals("REGISTER")) {
                result = userService.registerForCustomer((RegisterCustomerRequest) object);
                email = ((RegisterCustomerRequest) object).getEmail();
            }

//            if (type.equals("FORGOT_PASSWORD")) {
//                result = userService.forgotPassword((ForgotPasswordRequest) object);
//                email = ((ForgotPasswordRequest) object).getEmail();
//            }

            if (type.equals("CHANGE_PASSWORD")) {
                result = userService.changePassword((ChangePasswordRequest) object);
                email = ((ChangePasswordRequest) object).getEmail();
            }

            if (type.equals("UPDATE_EMAIL")) {
                result = userService.updateEmail((UpdateEmailRequest) object);
                //sau khi cập nhật xong thì tiến hành lấy email mới
                email = ((UpdateEmailRequest) object).getNew_email();
            }

            if (result instanceof ErrorDTO) {
                return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
            }
            //set thông tin cho otp request
            UserEntity user = userRepository.findByEmail(email);
            otpVerificationRequest.setName_status("VERIFIED");
            otpVerificationRequest.setId_user(user.getId_user());
            otpVerificationRequest.setId(otpVerificationDTO.getId_otp());
            otpVerificationService.updateOtp(otpVerificationRequest);

        } else {
            MessageResponse response = new MessageResponse();
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("OTP không chính xác");
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PostMapping(value = "/api/register/technician/")
    public ResponseEntity<Object> RegisterForTechnician(@RequestBody RegisterTechnicianRequest registerTechnicianRequest, HttpSession session) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        try {
            //Random otp code
            String otpCode = String.format("%06d", new Random().nextInt(999999));

            //Lưu user và otp vào sesstion
            session.setAttribute("technician", registerTechnicianRequest);
            session.setAttribute("otpCode", otpCode);
            session.setAttribute("expiry", System.currentTimeMillis() + 300000); //thời gian sống là 5p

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
                                                            Xác thực đăng ký kỹ thuật viên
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
                                                            Cảm ơn bạn đã đăng ký trở thành
                                                            kỹ thuật viên của KingTech -
                                                            nền tảng kết nối khách hàng với
                                                            các dịch vụ sửa chữa tại nhà.
                                                        </p>
                            
                                                        <p>
                                                            Vui lòng sử dụng mã xác thực bên dưới
                                                            để hoàn tất quá trình đăng ký
                                                            tài khoản kỹ thuật viên.
                                                        </p>
                            
                                                        <!-- OTP BOX -->
                                                        <table width="100%%" cellpadding="0"
                                                               cellspacing="0"
                                                               role="presentation"
                                                               style="margin:24px 0;
                                                                      background-color:#fff7ed;
                                                                      border:1px solid #fdba74;
                                                                      border-radius:12px;">
                            
                                                            <tr>
                                                                <td align="center"
                                                                    style="padding:24px 10px;">
                            
                                                                    <strong style="font-size:13px;
                                                                                   color:#c2410c;">
                                                                        MÃ XÁC THỰC OTP
                                                                    </strong>
                            
                                                                    <p style="margin:16px 0;
                                                                              font-size:36px;
                                                                              font-weight:bold;
                                                                              letter-spacing:6px;
                                                                              color:#ea580c;">
                                                                        %s
                                                                    </p>
                            
                                                                    <span style="font-size:13px;
                                                                                 color:#9a3412;">
                                                                        Có hiệu lực trong
                                                                        <strong>5 phút</strong>
                                                                    </span>
                            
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
                            
                                                                    <p style="margin:8px 0 0;
                                                                              font-size:14px;
                                                                              color:#991b1b;">
                                                                        Không chia sẻ mã OTP
                                                                        cho bất kỳ ai, kể cả
                                                                        nhân viên KingTech.
                                                                    </p>
                            
                                                                </td>
                                                            </tr>
                            
                                                        </table>
                            
                                                        <p style="margin-top:24px;">
                                                            Nếu bạn không thực hiện yêu cầu
                                                            đăng ký tài khoản này, vui lòng
                                                            bỏ qua email và không sử dụng mã OTP.
                                                        </p>
                            
                                                        <p>
                                                            KingTech mong muốn được đồng hành
                                                            cùng bạn trong việc mang đến những
                                                            dịch vụ sửa chữa chất lượng,
                                                            uy tín và chuyên nghiệp cho khách hàng.
                                                        </p>
                            
                                                        <p>
                                                            Chúc bạn có những trải nghiệm
                                                            tốt đẹp khi đồng hành cùng KingTech!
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
                    escapeHtml(registerTechnicianRequest.getFull_name()),
                    escapeHtml(String.valueOf(otpCode))
            );

// Nội dung văn bản dự phòng
            String plainText = String.format("""
                            KINGTECH - XÁC THỰC ĐĂNG KÝ KỸ THUẬT VIÊN
                            
                            Xin chào %s,
                            
                            Cảm ơn bạn đã đăng ký trở thành kỹ thuật viên
                            của KingTech.
                            
                            Vui lòng sử dụng mã xác thực bên dưới để
                            hoàn tất quá trình đăng ký tài khoản.
                            
                            MÃ XÁC THỰC OTP: %s
                            
                            Mã OTP có hiệu lực trong 5 phút.
                            
                            LƯU Ý BẢO MẬT:
                            Không chia sẻ mã OTP cho bất kỳ ai,
                            kể cả nhân viên KingTech.
                            
                            Nếu bạn không thực hiện yêu cầu đăng ký này,
                            vui lòng bỏ qua email.
                            
                            Chúc bạn có những trải nghiệm tốt đẹp
                            khi đồng hành cùng KingTech!
                            
                            Trân trọng,
                            Bộ phận Hỗ trợ kỹ thuật viên
                            KINGTECH
                            """,
                    registerTechnicianRequest.getFull_name(),
                    otpCode
            );

// Gửi email HTML
            mailService.sendHtmlEmail(
                    registerTechnicianRequest.getEmail(),
                    "[KingTech] Mã xác thực đăng ký kỹ thuật viên",
                    plainText,
                    emailContent
            );
            messageResponse.setMessage("OTP code has been sent to email");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return new ResponseEntity<>(messageResponse, HttpStatus.OK);
        } catch (Exception ex) {
            errorDTO.setMessage("Can not send otp code");
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping(value = "/api/forgotpassword/send-otp/")
    public ResponseEntity<Object> forgotPasswordSendOtp(@RequestParam String email) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        UserDTO userDTO = userService.findByEmail(email);
        try {
            //Random otp code
            String otpCode = String.format("%06d", new Random().nextInt(999999));

            //Luu otp vao database
            OtpVerificationRequest otpVerificationRequest = new OtpVerificationRequest();
            otpVerificationRequest.setExpires_at(LocalDateTime.now().plusMinutes(5));
            otpVerificationRequest.setName_status("UNVERIFIED");
            otpVerificationRequest.setEmail(email);
            //lấy ra id của user thông qua email khi đăng kí thành công
            otpVerificationRequest.setOtpCode(otpCode);
            otpVerificationRequest.setId_user(userDTO.getId_user());
            otpVerificationService.saveOtp(otpVerificationRequest);

            String fullName = userService.findByEmail(email).getFull_name();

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
                                                            Khôi phục mật khẩu
                                                        </h2>
                            
                                                        <p style="margin:8px 0 0;
                                                                  font-size:14px;
                                                                  color:#64748b;">
                                                            Xác thực quyền sở hữu tài khoản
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
                                                            KingTech đã nhận được yêu cầu
                                                            khôi phục mật khẩu tài khoản
                                                            của bạn.
                                                        </p>
                            
                                                        <p>
                                                            Vui lòng sử dụng mã xác thực
                                                            bên dưới để xác minh tài khoản
                                                            và thiết lập mật khẩu mới.
                                                        </p>
                            
                                                        <!-- OTP BOX -->
                                                        <table width="100%%" cellpadding="0"
                                                               cellspacing="0"
                                                               role="presentation"
                                                               style="margin:24px 0;
                                                                      background-color:#fff7ed;
                                                                      border:1px solid #fdba74;
                                                                      border-radius:12px;">
                            
                                                            <tr>
                                                                <td align="center"
                                                                    style="padding:24px 10px;">
                            
                                                                    <strong style="font-size:13px;
                                                                                   color:#c2410c;">
                                                                        MÃ XÁC THỰC OTP
                                                                    </strong>
                            
                                                                    <p style="margin:16px 0;
                                                                              font-size:36px;
                                                                              font-weight:bold;
                                                                              letter-spacing:6px;
                                                                              color:#ea580c;">
                                                                        %s
                                                                    </p>
                            
                                                                    <span style="font-size:13px;
                                                                                 color:#9a3412;">
                                                                        Có hiệu lực trong
                                                                        <strong>5 phút</strong>
                                                                    </span>
                            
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
                            
                                                                    <p style="margin:8px 0 0;
                                                                              font-size:14px;
                                                                              color:#991b1b;">
                                                                        Không chia sẻ mã OTP
                                                                        cho bất kỳ ai, kể cả
                                                                        nhân viên KingTech.
                                                                    </p>
                            
                                                                </td>
                                                            </tr>
                            
                                                        </table>
                            
                                                        <p style="margin-top:24px;">
                                                            Nếu bạn không thực hiện yêu cầu
                                                            khôi phục mật khẩu, vui lòng
                                                            bỏ qua email này và không cung cấp
                                                            mã OTP cho người khác.
                                                        </p>
                            
                                                        <p>
                                                            KingTech luôn coi trọng sự an toàn
                                                            và bảo mật thông tin tài khoản
                                                            của khách hàng.
                                                        </p>
                            
                                                        <!-- SIGNATURE -->
                                                        <hr style="border:0;
                                                                   border-top:1px solid #e2e8f0;
                                                                   margin:24px 0 16px;">
                            
                                                        <p style="margin:0;">
                                                            Trân trọng,
                                                        </p>
                            
                                                        <strong style="color:#1e293b;">
                                                            Bộ phận Chăm sóc khách hàng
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
                    escapeHtml(String.valueOf(otpCode))
            );

// Nội dung văn bản dự phòng
            String plainText = String.format("""
                            KINGTECH - KHÔI PHỤC MẬT KHẨU
                            
                            Xin chào %s,
                            
                            KingTech đã nhận được yêu cầu khôi phục
                            mật khẩu tài khoản của bạn.
                            
                            Vui lòng sử dụng mã xác thực bên dưới
                            để thiết lập mật khẩu mới.
                            
                            MÃ XÁC THỰC OTP: %s
                            
                            Mã OTP có hiệu lực trong 5 phút.
                            
                            LƯU Ý BẢO MẬT:
                            Không chia sẻ mã OTP cho bất kỳ ai,
                            kể cả nhân viên KingTech.
                            
                            Nếu bạn không thực hiện yêu cầu này,
                            vui lòng bỏ qua email và không cung cấp
                            mã OTP cho người khác.
                            
                            Trân trọng,
                            Bộ phận Chăm sóc khách hàng
                            KINGTECH
                            """,
                    fullName,
                    otpCode
            );

// Gửi email HTML
            mailService.sendHtmlEmail(
                    email,
                    "[KingTech] Mã xác thực khôi phục mật khẩu",
                    plainText,
                    emailContent
            );
            messageResponse.setMessage("OTP code has been sent to email");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return new ResponseEntity<>(messageResponse, HttpStatus.OK);
        } catch (Exception ex) {
            errorDTO.setMessage("Can not send otp code");
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping(value = "/api/forgotpassword/")
    public ResponseEntity<Object> forgotPassword(@RequestBody ForgotPasswordRequest forgotPasswordRequest) {
        Object result = userService.forgotPassword(forgotPasswordRequest);
        object = forgotPasswordRequest;
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }


    @PostMapping(value = "/api/changepassword/")
    public ResponseEntity<Object> changePassword(@RequestBody ChangePasswordRequest changePasswordRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        object = changePasswordRequest;
        UserDTO userDTO = userService.findByEmail(changePasswordRequest.getEmail());
        try {
            //Random otp code
            String otpCode = String.format("%06d", new Random().nextInt(999999));

            //Luu otp vao database
            OtpVerificationRequest otpVerificationRequest = new OtpVerificationRequest();
            otpVerificationRequest.setExpires_at(LocalDateTime.now().plusMinutes(5));
            otpVerificationRequest.setName_status("UNVERIFIED");
            otpVerificationRequest.setEmail(changePasswordRequest.getEmail());
            //lấy ra id của user thông qua email khi đăng kí thành công
            otpVerificationRequest.setOtpCode(otpCode);
            otpVerificationRequest.setId_user(null);
            otpVerificationService.saveOtp(otpVerificationRequest);

            String fullName = userService
                    .findByEmail(changePasswordRequest.getEmail())
                    .getFull_name();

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
                                                            Xác thực bảo mật
                                                        </h2>
                            
                                                        <p style="margin:8px 0 0;
                                                                  font-size:14px;
                                                                  color:#64748b;">
                                                            Yêu cầu thay đổi mật khẩu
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
                                                                Kính gửi Quý khách %s,
                                                            </strong>
                                                        </p>
                            
                                                        <p>
                                                            KingTech đã nhận được yêu cầu
                                                            thay đổi mật khẩu tài khoản
                                                            của Quý khách.
                                                        </p>
                            
                                                        <p>
                                                            Vui lòng sử dụng mã xác thực
                                                            bên dưới để tiếp tục.
                                                        </p>
                            
                                                        <!-- OTP BOX -->
                                                        <table width="100%%" cellpadding="0"
                                                               cellspacing="0"
                                                               role="presentation"
                                                               style="margin:24px 0;
                                                                      background-color:#fff7ed;
                                                                      border:1px solid #fdba74;
                                                                      border-radius:12px;">
                            
                                                            <tr>
                                                                <td align="center"
                                                                    style="padding:24px 10px;">
                            
                                                                    <strong style="font-size:13px;
                                                                                   color:#c2410c;">
                                                                        MÃ XÁC THỰC OTP
                                                                    </strong>
                            
                                                                    <p style="margin:16px 0;
                                                                              font-size:36px;
                                                                              font-weight:bold;
                                                                              letter-spacing:6px;
                                                                              color:#ea580c;">
                                                                        %s
                                                                    </p>
                            
                                                                    <span style="font-size:13px;
                                                                                 color:#9a3412;">
                                                                        Có hiệu lực trong
                                                                        <strong>5 phút</strong>
                                                                    </span>
                            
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
                            
                                                                    <p style="margin:8px 0 0;
                                                                              font-size:14px;
                                                                              color:#991b1b;">
                                                                        Không chia sẻ mã OTP
                                                                        cho bất kỳ ai, kể cả
                                                                        nhân viên KingTech.
                                                                    </p>
                            
                                                                </td>
                                                            </tr>
                            
                                                        </table>
                            
                                                        <p style="margin-top:24px;">
                                                            Nếu Quý khách không thực hiện
                                                            yêu cầu này, vui lòng bỏ qua
                                                            email và không sử dụng mã OTP.
                                                        </p>
                            
                                                        <!-- SIGNATURE -->
                                                        <hr style="border:0;
                                                                   border-top:1px solid #e2e8f0;
                                                                   margin:24px 0 16px;">
                            
                                                        <p style="margin:0;">
                                                            Trân trọng,
                                                        </p>
                            
                                                        <strong style="color:#1e293b;">
                                                            Bộ phận Chăm sóc khách hàng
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
                    escapeHtml(String.valueOf(otpCode))
            );

            String plainText = String.format("""
                            KINGTECH - XÁC THỰC BẢO MẬT
                            
                            Kính gửi Quý khách %s,
                            
                            KingTech đã nhận được yêu cầu thay đổi mật khẩu
                            tài khoản của Quý khách.
                            
                            MÃ XÁC THỰC OTP: %s
                            
                            Mã OTP có hiệu lực trong 5 phút.
                            
                            Không chia sẻ mã OTP cho bất kỳ ai,
                            kể cả nhân viên KingTech.
                            
                            Nếu Quý khách không thực hiện yêu cầu này,
                            vui lòng bỏ qua email.
                            
                            Trân trọng,
                            Bộ phận Chăm sóc khách hàng
                            KINGTECH
                            """,
                    fullName,
                    otpCode
            );

            mailService.sendHtmlEmail(
                    changePasswordRequest.getEmail(),
                    "[KingTech] Mã xác thực thay đổi mật khẩu",
                    plainText,
                    emailContent
            );
            messageResponse.setMessage("OTP code has been sent to email");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return new ResponseEntity<>(messageResponse, HttpStatus.OK);
        } catch (Exception ex) {
            errorDTO.setMessage("Can not send otp code");
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping(value = "/api/email")
    public ResponseEntity<Object> updateEmail(@RequestBody UpdateEmailRequest updateEmailRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        UserDTO userDTO = userService.findByEmail(updateEmailRequest.getOld_email());
        try {
            //Random otp code
            String otpCode = String.format("%06d", new Random().nextInt(999999));

            //Luu otp vao database
            OtpVerificationRequest otpVerificationRequest = new OtpVerificationRequest();
            otpVerificationRequest.setExpires_at(LocalDateTime.now().plusMinutes(5));
            otpVerificationRequest.setName_status("UNVERIFIED");
            otpVerificationRequest.setEmail(updateEmailRequest.getOld_email());
            //lấy ra id của user thông qua email khi đăng kí thành công
            otpVerificationRequest.setOtpCode(otpCode);
            otpVerificationRequest.setId_user(null);
            otpVerificationService.saveOtp(otpVerificationRequest);

            object = updateEmailRequest;

            String fullName = userService
                    .findByEmail(updateEmailRequest.getOld_email())
                    .getFull_name();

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
                                                            Xác thực thay đổi email
                                                        </h2>
                            
                                                        <p style="margin:8px 0 0;
                                                                  font-size:14px;
                                                                  color:#64748b;">
                                                            Xác minh quyền sở hữu tài khoản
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
                                                            KingTech đã nhận được yêu cầu
                                                            thay đổi địa chỉ email liên kết
                                                            với tài khoản của bạn.
                                                        </p>
                            
                                                        <p>
                                                            Để đảm bảo an toàn thông tin tài khoản,
                                                            vui lòng sử dụng mã xác thực bên dưới
                                                            để xác minh và tiếp tục quá trình
                                                            cập nhật địa chỉ email.
                                                        </p>
                            
                                                        <!-- OTP BOX -->
                                                        <table width="100%%" cellpadding="0"
                                                               cellspacing="0"
                                                               role="presentation"
                                                               style="margin:24px 0;
                                                                      background-color:#fff7ed;
                                                                      border:1px solid #fdba74;
                                                                      border-radius:12px;">
                            
                                                            <tr>
                                                                <td align="center"
                                                                    style="padding:24px 10px;">
                            
                                                                    <strong style="font-size:13px;
                                                                                   color:#c2410c;">
                                                                        MÃ XÁC THỰC OTP
                                                                    </strong>
                            
                                                                    <p style="margin:16px 0;
                                                                              font-size:36px;
                                                                              font-weight:bold;
                                                                              letter-spacing:6px;
                                                                              color:#ea580c;">
                                                                        %s
                                                                    </p>
                            
                                                                    <span style="font-size:13px;
                                                                                 color:#9a3412;">
                                                                        Có hiệu lực trong
                                                                        <strong>5 phút</strong>
                                                                    </span>
                            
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
                            
                                                                    <p style="margin:8px 0 0;
                                                                              font-size:14px;
                                                                              color:#991b1b;">
                                                                        Không chia sẻ mã OTP
                                                                        cho bất kỳ ai, kể cả
                                                                        nhân viên KingTech.
                                                                    </p>
                            
                                                                </td>
                                                            </tr>
                            
                                                        </table>
                            
                                                        <p style="margin-top:24px;">
                                                            Nếu bạn không thực hiện yêu cầu
                                                            thay đổi địa chỉ email này,
                                                            vui lòng không sử dụng mã OTP
                                                            và kiểm tra bảo mật tài khoản.
                                                        </p>
                            
                                                        <p>
                                                            KingTech luôn coi trọng sự an toàn
                                                            và bảo mật thông tin cá nhân
                                                            của khách hàng.
                                                        </p>
                            
                                                        <!-- SIGNATURE -->
                                                        <hr style="border:0;
                                                                   border-top:1px solid #e2e8f0;
                                                                   margin:24px 0 16px;">
                            
                                                        <p style="margin:0;">
                                                            Trân trọng,
                                                        </p>
                            
                                                        <strong style="color:#1e293b;">
                                                            Bộ phận Chăm sóc khách hàng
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
                    escapeHtml(String.valueOf(otpCode))
            );

// Nội dung văn bản dự phòng
            String plainText = String.format("""
                            KINGTECH - XÁC THỰC THAY ĐỔI EMAIL
                            
                            Xin chào %s,
                            
                            KingTech đã nhận được yêu cầu thay đổi
                            địa chỉ email liên kết với tài khoản của bạn.
                            
                            Vui lòng sử dụng mã xác thực bên dưới
                            để tiếp tục quá trình cập nhật email.
                            
                            MÃ XÁC THỰC OTP: %s
                            
                            Mã OTP có hiệu lực trong 5 phút.
                            
                            LƯU Ý BẢO MẬT:
                            Không chia sẻ mã OTP cho bất kỳ ai,
                            kể cả nhân viên KingTech.
                            
                            Nếu bạn không thực hiện yêu cầu này,
                            vui lòng không sử dụng mã OTP
                            và kiểm tra bảo mật tài khoản.
                            
                            Trân trọng,
                            Bộ phận Chăm sóc khách hàng
                            KINGTECH
                            """,
                    fullName,
                    otpCode
            );

// Gửi email HTML đến địa chỉ email hiện tại
            mailService.sendHtmlEmail(
                    updateEmailRequest.getOld_email(),
                    "[KingTech] Mã xác thực thay đổi địa chỉ email",
                    plainText,
                    emailContent
            );
            messageResponse.setMessage("OTP code has been sent to email");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return new ResponseEntity<>(messageResponse, HttpStatus.OK);
        } catch (Exception ex) {
            errorDTO.setMessage("Can not send otp code");
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping(value = "/api/resend-otp/")
    public ResponseEntity<Object> resendOtp() {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        try {
            RegisterCustomerRequest registerCustomerRequest = (RegisterCustomerRequest) object;
            if (registerCustomerRequest == null) {
                messageResponse.setMessage("Session expired");
                messageResponse.setHttpStatus(HttpStatus.BAD_REQUEST);
                return new ResponseEntity<>(messageResponse, HttpStatus.BAD_REQUEST);
            }

            //tạo lại mã otp mới
            String otpCode = String.format("%06d", new Random().nextInt(999999));

            //Luu otp vao database
            OtpVerificationRequest otpVerificationRequest = new OtpVerificationRequest();
            otpVerificationRequest.setExpires_at(LocalDateTime.now().plusMinutes(5));
            otpVerificationRequest.setName_status("UNVERIFIED");
            otpVerificationRequest.setEmail(registerCustomerRequest.getEmail());
            //lấy ra id của user thông qua email khi đăng kí thành công
            otpVerificationRequest.setOtpCode(otpCode);
            otpVerificationRequest.setId_user(null);

            otpVerificationService.saveOtp(otpVerificationRequest);

            String fullName = registerCustomerRequest.getFull_name();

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
                                                            Xác thực đăng ký tài khoản
                                                        </h2>
                            
                                                        <p style="margin:8px 0 0;
                                                                  font-size:14px;
                                                                  color:#64748b;">
                                                            Chào mừng bạn đến với KingTech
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
                                                            Cảm ơn bạn đã lựa chọn KingTech
                                                            và đăng ký tài khoản trên hệ thống
                                                            dịch vụ sửa chữa tại nhà của chúng tôi.
                                                        </p>
                            
                                                        <p>
                                                            Vui lòng sử dụng mã xác thực bên dưới
                                                            để hoàn tất quá trình đăng ký tài khoản.
                                                        </p>
                            
                                                        <!-- OTP BOX -->
                                                        <table width="100%%" cellpadding="0"
                                                               cellspacing="0"
                                                               role="presentation"
                                                               style="margin:24px 0;
                                                                      background-color:#fff7ed;
                                                                      border:1px solid #fdba74;
                                                                      border-radius:12px;">
                            
                                                            <tr>
                                                                <td align="center"
                                                                    style="padding:24px 10px;">
                            
                                                                    <strong style="font-size:13px;
                                                                                   color:#c2410c;">
                                                                        MÃ XÁC THỰC OTP
                                                                    </strong>
                            
                                                                    <p style="margin:16px 0;
                                                                              font-size:36px;
                                                                              font-weight:bold;
                                                                              letter-spacing:6px;
                                                                              color:#ea580c;">
                                                                        %s
                                                                    </p>
                            
                                                                    <span style="font-size:13px;
                                                                                 color:#9a3412;">
                                                                        Có hiệu lực trong
                                                                        <strong>5 phút</strong>
                                                                    </span>
                            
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
                            
                                                                    <p style="margin:8px 0 0;
                                                                              font-size:14px;
                                                                              color:#991b1b;">
                                                                        Không chia sẻ mã OTP
                                                                        cho bất kỳ ai, kể cả
                                                                        nhân viên KingTech.
                                                                    </p>
                            
                                                                </td>
                                                            </tr>
                            
                                                        </table>
                            
                                                        <p style="margin-top:24px;">
                                                            Nếu bạn không thực hiện yêu cầu
                                                            đăng ký tài khoản này, vui lòng
                                                            bỏ qua email và không sử dụng mã OTP.
                                                        </p>
                            
                                                        <p>
                                                            KingTech rất hân hạnh được đồng hành
                                                            cùng bạn và mang đến những trải nghiệm
                                                            dịch vụ sửa chữa tiện lợi, an toàn
                                                            và chuyên nghiệp.
                                                        </p>
                            
                                                        <!-- SIGNATURE -->
                                                        <hr style="border:0;
                                                                   border-top:1px solid #e2e8f0;
                                                                   margin:24px 0 16px;">
                            
                                                        <p style="margin:0;">
                                                            Trân trọng,
                                                        </p>
                            
                                                        <strong style="color:#1e293b;">
                                                            Bộ phận Chăm sóc khách hàng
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
                    escapeHtml(String.valueOf(otpCode))
            );

// Nội dung văn bản dự phòng
            String plainText = String.format("""
                            KINGTECH - XÁC THỰC ĐĂNG KÝ TÀI KHOẢN
                            
                            Xin chào %s,
                            
                            Cảm ơn bạn đã đăng ký tài khoản KingTech.
                            
                            Vui lòng sử dụng mã xác thực bên dưới
                            để hoàn tất quá trình đăng ký tài khoản.
                            
                            MÃ XÁC THỰC OTP: %s
                            
                            Mã OTP có hiệu lực trong 5 phút.
                            
                            LƯU Ý BẢO MẬT:
                            Không chia sẻ mã OTP cho bất kỳ ai,
                            kể cả nhân viên KingTech.
                            
                            Nếu bạn không thực hiện yêu cầu đăng ký này,
                            vui lòng bỏ qua email.
                            
                            Trân trọng,
                            Bộ phận Chăm sóc khách hàng
                            KINGTECH
                            """,
                    fullName,
                    otpCode
            );

// Gửi email HTML
            mailService.sendHtmlEmail(
                    registerCustomerRequest.getEmail(),
                    "[KingTech] Mã xác thực đăng ký tài khoản",
                    plainText,
                    emailContent
            );
            messageResponse.setMessage("OTP code has been sent to email");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return new ResponseEntity<>(messageResponse, HttpStatus.OK);
        } catch (Exception ex) {
            errorDTO.setMessage("Can not send otp code");
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/api/logout/")
    public ResponseEntity<Object> logout(
            @CookieValue(
                    value = "refreshToken",
                    required = false
            ) String cookieRefreshToken,

            @RequestBody(required = false)
            Map<String, String> body,

            HttpServletResponse response
    ) {

        String bodyRefreshToken = body != null
                ? body.get("refreshToken")
                : null;

        String refreshToken =
                bodyRefreshToken != null
                        && !bodyRefreshToken.isBlank()
                        ? bodyRefreshToken
                        : cookieRefreshToken;

        if (refreshToken != null && !refreshToken.isBlank()) {
            refreshTokenService.revokeToken(refreshToken);
        }

        clearTokenCookies(response);

        MessageResponse messageResponse = new MessageResponse();

        messageResponse.setMessage("Logout success");
        messageResponse.setHttpStatus(HttpStatus.OK);

        return ResponseEntity.ok(messageResponse);
    }

    private void clearTokenCookies(HttpServletResponse response) {

        ResponseCookie accessCookie =
                ResponseCookie.from("token", "")
                        .httpOnly(false)
                        .secure(false)
                        .sameSite("Lax")
                        .path("/")
                        .maxAge(0)
                        .build();

        ResponseCookie refreshCookie =
                ResponseCookie.from("refreshToken", "")
                        .httpOnly(true)
                        .secure(false)
                        .sameSite("Lax")
                        .path("/api/")
                        .maxAge(0)
                        .build();

        response.addHeader(
                HttpHeaders.SET_COOKIE,
                accessCookie.toString()
        );

        response.addHeader(
                HttpHeaders.SET_COOKIE,
                refreshCookie.toString()
        );
    }

    // Dùng cho app di động
    @PostMapping("/api/auth/google-login")
    public ResponseEntity<?> loginGoogle(
            @RequestBody Map<String, String> body
    ) {
        try {
            String idTokenString = body.get("token");

            if (idTokenString == null || idTokenString.isBlank()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Missing Google token");
            }

            GoogleIdTokenVerifier verifier =
                    new GoogleIdTokenVerifier.Builder(
                            new NetHttpTransport(),
                            GsonFactory.getDefaultInstance()
                    )
                            .setAudience(
                                    Collections.singletonList(googleClientId)
                            )
                            .build();

            GoogleIdToken idToken = verifier.verify(idTokenString);

            if (idToken == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("Invalid Google token");
            }

            GoogleIdToken.Payload payload = idToken.getPayload();

            String email = payload.getEmail();
            String name = (String) payload.get("name");
            String avatarUrl = (String) payload.get("picture");

            // Kiểm tra email đã được Google xác thực
            if (email == null ||
                    !Boolean.TRUE.equals(payload.getEmailVerified())) {

                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("Google email is not verified");
            }

            // Tìm khách hàng
            CustomerEntity customer =
                    customerRepository.findByEmail(email);

            // Nếu chưa có tài khoản thì tạo mới
            if (customer == null) {

                byte[] avatarBytes = null;

                if (avatarUrl != null && !avatarUrl.isBlank()) {
                    try {
                        URLConnection connection =
                                new URL(avatarUrl).openConnection();

                        connection.setConnectTimeout(5000);
                        connection.setReadTimeout(5000);

                        try (InputStream in = connection.getInputStream()) {
                            avatarBytes = in.readNBytes(5 * 1024 * 1024 + 1);

                            if (avatarBytes.length > 5 * 1024 * 1024) {
                                avatarBytes = null;
                            }
                        }

                    } catch (Exception e) {
                        e.printStackTrace();
                    }
                }

                RoleEntity role =
                        roleRepository.findByRoleName("CUSTOMER");

                if (role == null) {
                    return ResponseEntity
                            .status(HttpStatus.INTERNAL_SERVER_ERROR)
                            .body("Customer role not found");
                }

                customer = new CustomerEntity();

                customer.setId_user(RandomIdUtils.generateRandomId());
                customer.setEmail(email);
                customer.setFull_name(name);
                customer.setStatusAccount(StatusAccount.ACTIVE);
                customer.setAvatar(avatarBytes);
                customer.setCreated_at(LocalDateTime.now());
                customer.setUpdated_at(LocalDateTime.now());

                customer.getRoleEntities().add(role);

                customer = customerRepository.save(customer);
                WalletEntity walletEntity = new WalletEntity();

                walletEntity.setIdWallet(
                        UUID.randomUUID().toString()
                );

                walletEntity.setUserEntity(customer);

                // Số dư ban đầu bằng 0
                walletEntity.setBalance((double)0);

                // Chưa thiết lập mã PIN
                walletEntity.setCode(null);
                // 6. Lưu ví
                walletRepository.save(walletEntity);
                role.getUserEntities().add(customer);
                roleRepository.save(role);
            }

            // Tạo Access Token (15 phút)
            String jwt = jwtTokenUtils.generateToken(customer);

            // Tạo Refresh Token (30 ngày)
            String refreshToken =
                    refreshTokenService.createRefreshToken(customer);

            // Response trả về cho ứng dụng di động
            Map<String, Object> response = new HashMap<>();

            response.put("token", jwt);
            response.put("refreshToken", refreshToken);
            response.put("email", email);
            response.put("name", name);
            response.put("avatar", avatarUrl);
            response.put("id_user", customer.getId_user());

            response.put(
                    "roles",
                    customer.getRoleEntities()
                            .stream()
                            .map(RoleEntity::getRoleName)
                            .toList()
            );

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Google login failed");
        }
    }

    @GetMapping("/api/admin/status/account")
    public ResponseEntity<?> getStatusAccount() {
        return ResponseEntity.ok(StatusAccount.values());
    }

    @PutMapping(value = "/api/admin/status/account")
    public ResponseEntity<Object> updateStatusAccount(@RequestBody UpdateStatusAccountRequest updateStatusAccountRequest) {
        Object result = userService.updateStatusAccount(updateStatusAccountRequest);
        if (result instanceof ErrorDTO) {
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    private String escapeHtml(String content) {
        if (content == null) return "";
        return content.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;")
                .replace("\r\n", "\n").replace("\r", "\n").replace("\n", "<br>");
    }
}
