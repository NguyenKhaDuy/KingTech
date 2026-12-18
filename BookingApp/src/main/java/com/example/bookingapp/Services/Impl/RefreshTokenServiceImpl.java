package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.RefreshTokenEntity;
import com.example.bookingapp.Entity.StatusAccount;
import com.example.bookingapp.Entity.UserEntity;
import com.example.bookingapp.Models.DTO.TokenPair;
import com.example.bookingapp.Repository.RefreshTokenRepository;
import com.example.bookingapp.Services.RefreshTokenService;
import com.example.bookingapp.Utils.JwtTokenUtils;
import com.example.bookingapp.Utils.RandomIdUtils;
import org.checkerframework.checker.units.qual.A;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;

@Service
public class RefreshTokenServiceImpl implements RefreshTokenService {
    @Autowired
    RefreshTokenRepository refreshTokenRepository;
    @Autowired
    JwtTokenUtils jwtTokenUtils;

    private final SecureRandom secureRandom = new SecureRandom();

    //thời hạn refresh 30 ngày
    public static final long REFRESH_TOKEN_DAYS = 30;

    // Tạo chuỗi refresh token ngẫu nhiên
    private String generateRandomToken() {

        byte[] bytes = new byte[32];

        secureRandom.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    // Hash refresh token trước khi lưu database
    private String hashToken(String token) {
        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Cannot hash refresh token",
                    e
            );
        }
    }

    private String saveRefreshToken(
            UserEntity user,
            LocalDateTime expiresAt
    ) {

        String rawToken = generateRandomToken();
        RefreshTokenEntity refreshTokenEntity = new RefreshTokenEntity();
        refreshTokenEntity.setIdRefreshToken(RandomIdUtils.generateRandomId());
        refreshTokenEntity.setTokenHash(hashToken(rawToken));
        refreshTokenEntity.setExpiresAt(expiresAt);
        refreshTokenEntity.setUserEntity(user);
        refreshTokenEntity.setCreatedAt(LocalDateTime.now());
        refreshTokenEntity.setRevoked(false);
        refreshTokenRepository.save(refreshTokenEntity);
        return rawToken;
    }

    @Override
    @Transactional
    public String createRefreshToken(UserEntity user) {
        return saveRefreshToken(
                user,
                LocalDateTime.now().plusDays(REFRESH_TOKEN_DAYS)
        );
    }

    @Override
    @Transactional
    public TokenPair refresh(String rawToken) {

        //Kiểm tra Refresh Token từ Cookie
        if (rawToken == null || rawToken.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Refresh token is required"
            );
        }

        // Tìm Refresh Token trong database
        RefreshTokenEntity oldRefreshToken =
                refreshTokenRepository
                        .findByTokenHashForUpdate(hashToken(rawToken))
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Refresh token not found"
                        ));

        // Kiểm tra token đã bị thu hồi chưa
        if (oldRefreshToken.isRevoked()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Refresh token has been revoked"
            );
        }

        // Kiểm tra thời gian hết hạn
        LocalDateTime now = LocalDateTime.now();

        if (oldRefreshToken.getExpiresAt() == null
                || !oldRefreshToken.getExpiresAt().isAfter(now)) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Refresh token has expired"
            );
        }

        // Lấy thông tin người dùng
        UserEntity user = oldRefreshToken.getUserEntity();

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User not found"
            );
        }

        System.out.println("[REFRESH] Account status: "
                + user.getStatusAccount());

        // Kiểm tra trạng thái tài khoản giống login()
        if (user.getStatusAccount() != StatusAccount.ACTIVE
                || !user.isEnabled()
                || !user.isAccountNonLocked()
                || !user.isAccountNonExpired()
                || !user.isCredentialsNonExpired()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Account is not available"
            );
        }

        System.out.println("[REFRESH] Tài khoản hợp lệ");

        // Tạo Access Token mới
        String accessToken = jwtTokenUtils.generateToken(user);

        // Tạo Refresh Token mới
        // Giữ nguyên thời gian hết hạn của phiên đăng nhập
        String newRefreshToken = saveRefreshToken(
                user,
                oldRefreshToken.getExpiresAt()
        );

        // Thu hồi Refresh Token cũ
        oldRefreshToken.setRevoked(true);

        refreshTokenRepository.save(oldRefreshToken);

        // Trả về cặp Token mới
        TokenPair tokenPair = new TokenPair();

        tokenPair.setToken(accessToken);
        tokenPair.setRefreshToken(newRefreshToken);
        tokenPair.setExpiresAt(
                oldRefreshToken.getExpiresAt()
        );


        return tokenPair;
    }

    @Override
    public void revokeToken(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return;
        }
        RefreshTokenEntity refreshToken = refreshTokenRepository.findByTokenHash(hashToken(rawToken));
        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);
    }

    @Override
    public void revokeAllTokens(UserEntity user) {
        List<RefreshTokenEntity> refreshTokenEntities = refreshTokenRepository.findAllByUserEntity(user);
        refreshTokenEntities.stream().forEach(refreshTokenEntity -> {
            refreshTokenEntity.setRevoked(true);
            refreshTokenRepository.save(refreshTokenEntity);
        });
    }
}
