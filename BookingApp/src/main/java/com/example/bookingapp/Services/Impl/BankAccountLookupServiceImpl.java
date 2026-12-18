
package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Services.BankAccountLookupService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;

@Service
public class BankAccountLookupServiceImpl
        implements BankAccountLookupService {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    @Value("${bankgateway.url:https://api.bankgateway.pro/api/v1/lookup}")
    private String lookupUrl;

    @Value("${bankgateway.api-key:}")
    private String apiKey;

    public BankAccountLookupServiceImpl(
            RestClient.Builder builder,
            ObjectMapper objectMapper) {

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(15));

        this.restClient = builder
                .requestFactory(factory)
                .build();

        this.objectMapper = objectMapper;
    }

    @Override
    public String lookupAccount(
            String bankCode,
            String accountNumber) {

        // KIỂM TRA DỮ LIỆU ĐẦU VÀO
        if (bankCode == null ||
                !bankCode.trim().matches("[a-zA-Z0-9_-]{2,30}")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mã ngân hàng không hợp lệ"
            );
        }

        if (accountNumber == null ||
                !accountNumber.replaceAll("\\s+", "")
                        .matches("\\d{4,25}")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số tài khoản không hợp lệ"
            );
        }

        if (apiKey == null || apiKey.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chưa cấu hình BankGateway API Key"
            );
        }

        if (lookupUrl == null || lookupUrl.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chưa cấu hình URL BankGateway"
            );
        }

        // CHUẨN HÓA DỮ LIỆU
        String normalizedBankCode =
                bankCode.trim().toUpperCase(Locale.ROOT);

        String normalizedAccount =
                accountNumber.replaceAll("\\s+", "");

        Map<String, String> body = Map.of(
                "bankCode", normalizedBankCode,
                "accountNumber", normalizedAccount
        );

        // Giữ nguyên key trong toàn bộ quá trình redirect
        String idempotencyKey = UUID.randomUUID().toString();

        try {

            // KIỂM TRA URL BAN ĐẦU
            URI currentUri = URI.create(lookupUrl.trim());

            validateBankGatewayUri(currentUri);

            ResponseEntity<byte[]> httpResponse = null;

            int maxRedirects = 3;

            Set<URI> visitedUris = new HashSet<>();

            // GỌI API VÀ XỬ LÝ REDIRECT
            for (int redirect = 0;
                 redirect <= maxRedirects;
                 redirect++) {

                // Kiểm tra vòng lặp chuyển hướng
                if (!visitedUris.add(currentUri)) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_GATEWAY,
                            "BankGateway bị lặp chuyển hướng"
                    );
                }

                httpResponse = restClient.post()
                        .uri(currentUri)
                        .header("X-API-Key", apiKey)
                        .header(
                                "Idempotency-Key",
                                idempotencyKey
                        )
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .toEntity(byte[].class);

                int status = httpResponse.getStatusCode().value();

                // Nếu không phải 307 hoặc 308
                // thì thoát vòng lặp và xử lý kết quả
                if (status != 307 && status != 308) {
                    break;
                }
                URI location = httpResponse.getHeaders().getLocation();
                if (location == null) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_GATEWAY,
                            "BankGateway chuyển hướng "
                                    + "nhưng không có Location"
                    );
                }
                if (redirect >= maxRedirects) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_GATEWAY,
                            "BankGateway chuyển hướng quá nhiều lần"
                    );
                }
                // Hỗ trợ cả URL tuyệt đối và tương đối
                URI nextUri = currentUri.resolve(location);
                // Kiểm tra URL trước khi gửi lại API Key
                validateBankGatewayUri(nextUri);
                // Giữ nguyên POST, body và Idempotency-Key
                currentUri = nextUri;
            }

            // KIỂM TRA HTTP RESPONSE
            if (httpResponse == null) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Không nhận được phản hồi BankGateway"
                );
            }
            int httpStatus = httpResponse.getStatusCode().value();

            if (httpResponse.getStatusCode().is3xxRedirection()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "BankGateway trả về chuyển hướng "
                                + "không được hỗ trợ: "
                                + httpStatus
                );
            }

            if (!httpResponse.getStatusCode().is2xxSuccessful()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "BankGateway trả về HTTP "
                                + httpStatus
                );
            }

            // ĐỌC RESPONSE BODY
            byte[] responseBytes = httpResponse.getBody();

            String responseBody = responseBytes == null
                    ? ""
                    : new String(
                    responseBytes,
                    StandardCharsets.UTF_8
            );

            if (responseBody.isBlank()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "BankGateway trả về dữ liệu trống"
                );
            }

            // Kiểm tra phản hồi HTML
            if (responseBody.stripLeading().startsWith("<")) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "BankGateway trả về HTML thay vì JSON"
                );
            }

            // CHUYỂN RESPONSE SANG JSON
            JsonNode response;
            try {
                response = objectMapper.readTree(responseBody);
            } catch (JsonProcessingException e) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "BankGateway trả về JSON không hợp lệ",
                        e
                );
            }

            if (response == null || !response.isObject()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Phản hồi BankGateway không hợp lệ"
                );
            }

            // KIỂM TRA KẾT QUẢ TRA CỨU
            if (!response.path("success").asBoolean(false)) {
                String errorCode = extractBankGatewayErrorCode(response);
                throw mapBankGatewayError(
                        httpStatus,
                        errorCode
                );
            }

            // LẤY THÔNG TIN TÀI KHOẢN
            JsonNode data = response.path("data");
            if (!data.isObject()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "BankGateway không trả về "
                                + "thông tin tài khoản"
                );
            }

            String accountName = data.path("accountName")
                    .asText("")
                    .trim();

            if (accountName.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "BankGateway không trả về "
                                + "tên chủ tài khoản"
                );
            }

            // XÁC MINH THÔNG TIN PHẢN HỒI
            String returnedBank = data.path("bankCode")
                    .asText("")
                    .trim();

            String returnedAccount = data.path("accountNumber")
                    .asText("")
                    .trim();

            if (!normalizedBankCode.equalsIgnoreCase(returnedBank)
                    || !normalizedAccount.equals(returnedAccount)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Thông tin phản hồi BankGateway "
                                + "không khớp yêu cầu"
                );
            }
            return accountName;

        } catch (RestClientResponseException e) {

            // XỬ LÝ LỖI HTTP
            int status = e.getStatusCode().value();
            if (e.getResponseHeaders() != null) {

                System.err.println(e.getResponseHeaders().getContentType());
            }
            String errorCode = "";
            try {
                JsonNode errorResponse = objectMapper.readTree(e.getResponseBodyAsString());
                errorCode = extractBankGatewayErrorCode(errorResponse);
            } catch (Exception ignored) {
                System.err.println("ERROR RESPONSE IS NOT JSON");
            }
            throw mapBankGatewayError(status, errorCode);
        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Không thể kết nối đến BankGateway. "
                            + "Vui lòng thử lại sau.",
                    e
            );
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Lỗi xử lý phản hồi BankGateway",
                    e
            );
        }
    }

    // KIỂM TRA URL BANKGATEWAY
    private void validateBankGatewayUri(URI uri) {
        if (uri == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "URL BankGateway không hợp lệ"
            );
        }

        String host = uri.getHost();
        String scheme = uri.getScheme();

        boolean allowedHost =
                "api.bankgateway.org".equalsIgnoreCase(host)
                        || "api.bankgateway.vn".equalsIgnoreCase(host);

        boolean allowedScheme =
                "https".equalsIgnoreCase(scheme);
        boolean allowedPort =
                uri.getPort() == -1 || uri.getPort() == 443;
        if (!allowedHost
                || !allowedScheme
                || !allowedPort
                || uri.getUserInfo() != null
                || uri.getFragment() != null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "URL BankGateway không hợp lệ"
            );
        }
    }

    // LẤY ERROR CODE TỪ JSON
    private String extractBankGatewayErrorCode(JsonNode response) {
        if (response == null || !response.isObject()) {
            return "";
        }
        String errorCode = response.path("error")
                .path("code")
                .asText("");

        if (errorCode.isBlank()) {

            errorCode = response.path("code")
                    .asText("");
        }

        return errorCode.trim()
                .toUpperCase(Locale.ROOT);
    }

    // XỬ LÝ CÁC MÃ LỖI BANKGATEWAY
    private ResponseStatusException mapBankGatewayError(
            int status,
            String errorCode) {
        String code = errorCode == null
                ? ""
                : errorCode.trim().toUpperCase(Locale.ROOT);

        // Node xử lý không khả dụng
        if ("NODE_UNAVAILABLE".equals(code)) {
            return new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Hệ thống xác minh tài khoản ngân hàng "
                            + "đang tạm thời gián đoạn. "
                            + "Vui lòng thử lại sau."
            );
        }
        // Hết hạn mức tra cứu
        if (status == 402 ||
                "QUOTA_EXHAUSTED".equals(code)) {

            return new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Tài khoản BankGateway không đủ hạn mức tra cứu"
            );
        }

        // Không tìm thấy tài khoản
        if ((status == 404 ||
                (status >= 200 && status < 300))
                && "NOT_FOUND".equals(code)) {

            return new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Không tìm thấy tài khoản ngân hàng"
            );
        }

        // Dữ liệu không hợp lệ
        if (status == 400 || status == 422) {

            return new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thông tin tra cứu ngân hàng không hợp lệ"
            );
        }

        // API Key hoặc quyền truy cập không hợp lệ
        if (status == 401 || status == 403) {

            return new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "BankGateway từ chối API Key hoặc quyền truy cập"
            );
        }

        // Vượt giới hạn request
        if (status == 429) {

            return new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Quá nhiều yêu cầu tra cứu. Vui lòng thử lại sau"
            );
        }

        // Lỗi máy chủ
        if (status == 502 ||
                status == 503 ||
                status == 504) {

            return new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Hệ thống tra cứu ngân hàng "
                            + "tạm thời không khả dụng"
            );
        }

        // Không tìm thấy endpoint
        if (status == 404) {

            return new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Không tìm thấy endpoint BankGateway"
            );
        }

        // HTTP thành công nhưng tra cứu thất bại
        if (status >= 200 && status < 300) {

            return new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "BankGateway không xác nhận tra cứu thành công"
            );
        }

        return new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "BankGateway trả về HTTP " + status
        );
    }
}
