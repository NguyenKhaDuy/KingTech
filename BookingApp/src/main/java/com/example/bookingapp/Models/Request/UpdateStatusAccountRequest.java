package com.example.bookingapp.Models.Request;

import com.example.bookingapp.Entity.StatusAccount;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateStatusAccountRequest {
    private String idUser;
    private StatusAccount statusAccount;
}
