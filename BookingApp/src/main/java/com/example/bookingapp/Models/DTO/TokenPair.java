package com.example.bookingapp.Models.DTO;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class TokenPair {
    private String token;
    private String refreshToken;
    private LocalDateTime expiresAt;
}
