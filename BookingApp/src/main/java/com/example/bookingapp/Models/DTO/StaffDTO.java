package com.example.bookingapp.Models.DTO;

import com.example.bookingapp.Entity.StatusAccount;
import com.example.bookingapp.Entity.StatusEntity;
import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.Column;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
public class StaffDTO {
    private String id_user;
    private String full_name;
    private String address;
    private String phone_number;
    private String email;
    private String avatarBase64;
    @JsonFormat(pattern = "dd-MM-yyyy")
    private LocalDate dob;
    private String gender;
    private String position;
    private String department;
    @JsonFormat(pattern = "dd/MM/yyyy")
    private LocalDate hiredAt;
    @JsonFormat(pattern = "dd/MM/yyyy HH:mm:ss")
    private LocalDateTime createdAt;
    @JsonFormat(pattern = "dd/MM/yyyy HH:mm:ss")
    private LocalDateTime updatedAt;
    private String status_staff;
    private StatusAccount statusAccount;
    private List<RoleDTO> roleDTOS;
}
