package com.example.bookingapp.Models.Request;

import com.example.bookingapp.Models.DTO.DetailInvoiceDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class InvoiceRequest {
    private String payment_method_id;
    private String customer_id;
    private String request_id;
    private List<DetailInvoiceDTO> detailInvoiceDTOS = new ArrayList<>();
}
