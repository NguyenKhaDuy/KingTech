package com.example.bookingapp.Models.DTO;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class InvoicesDTO {
    private String id_invoices;
    private Double total_amount;
    private Double total_discount;
    private String name_tech;
    private List<DetailInvoiceDTO> detailInvoiceDTOS = new ArrayList<>();
    @JsonFormat(pattern = "dd-MM-yyyy")
    private LocalDate paid_at;
    private String payment_method;
    private String code;
    private String name_status;
    private String voucherCode;
}
