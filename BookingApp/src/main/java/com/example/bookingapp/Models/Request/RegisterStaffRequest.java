package com.example.bookingapp.Models.Request;

import com.example.bookingapp.Entity.StatusAccount;
import com.example.bookingapp.Entity.StatusEntity;
import jakarta.persistence.Column;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class RegisterStaffRequest extends RegisterCustomerRequest{
    private String idStaff;
    private String position;
    private String department;
    @DateTimeFormat(pattern = "dd/MM/yyyy")
    private LocalDate hiredAt;
    @DateTimeFormat(pattern = "dd/MM/yyyy HH:mm:ss")
    private LocalDateTime createdAt;
    @DateTimeFormat(pattern = "dd/MM/yyyy HH:mm:ss")
    private LocalDateTime updatedAt;
    private String idRole;
    private String status_id;
    private StatusAccount statusAccount;
}
