package com.example.bookingapp.Models.DTO;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDateTime;

@Getter
@Setter
public class DetailFeedbackDTO {
    private String id_request;
    private String description;
    private String name_techinician; //tự set
    private String id_technician; //tự set
    private String name_service; // tự set
    private String name_customer; //tự set
    private String phone_number_customer; //tự set
    private String email_customer; //tự set
    private String id_feedback;
    private String content;
    private String idStaff;
    private String fullNameStaff;
    @JsonFormat(pattern = "dd-MM-yyyy HH:mm:ss")
    private LocalDateTime created_at;
    @JsonFormat(pattern = "dd-MM-yyyy HH:mm:ss")
    private LocalDateTime updated_at;
}
