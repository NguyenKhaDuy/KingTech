package com.example.bookingapp.Services;

import com.example.bookingapp.Entity.UserEntity;
import com.example.bookingapp.Models.DTO.TokenPair;
import org.springframework.stereotype.Service;

@Service
public interface RefreshTokenService {
    //tạo refresh token
    String createRefreshToken(UserEntity user);
    //làm mới access token và refresh token
    TokenPair refresh(String rawToken);
    //đăng xuất khỏi thiết bị hiện tại
    void revokeToken(String rawToken);
    //đăng xuất khỏi tất cả các thiết bị
    void revokeAllTokens(UserEntity user);
}
