package com.example.bookingapp.Models.DTO;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DebtTechnicianDTO {
    private String id_user;
    private String full_name;
    private String address;
    private String phone_number;
    private String email;
    private String avatarBase64;
    private Double technician_debt;
}
