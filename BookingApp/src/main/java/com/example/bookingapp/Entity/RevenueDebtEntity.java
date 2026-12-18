package com.example.bookingapp.Entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(name = "RevenueDebt")
public class RevenueDebtEntity {
    @Id
    @Column(name = "id")
    private String id;

    // Số tiền công nợ đã thanh toán
    @Column(name = "amount")
    private Double amount;

    @ManyToOne
    @JoinColumn(name = "id_technician")
    private TechnicianEntity technicianEntity;

    @ManyToOne
    @JoinColumn(name = "id_method")
    private PaymentMethodEntity paymentMethodEntity;

    @Column(name = "paid_at")
    private LocalDate paidAt;
}
