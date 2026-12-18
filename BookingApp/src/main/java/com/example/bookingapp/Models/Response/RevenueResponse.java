package com.example.bookingapp.Models.Response;

import lombok.Getter;
import lombok.Setter;
import org.springframework.http.HttpStatus;

@Getter
@Setter
public class RevenueResponse {

    // Tổng doanh thu từ hóa đơn đã thanh toán
    private float totalPaidInvoiceRevenue;

    // Tổng doanh thu từ hóa đơn chưa thanh toán
    private float totalUnpaidInvoiceRevenue;

    // Tổng chi phí voucher đã sử dụng
    private float totalVoucherCost;

    // Tổng công nợ kỹ thuật viên đã thanh toán
    private float totalPaidDebtCost;

    // Doanh thu thực tế đã thu về công ty
    private float totalRevenueCost; // totalPaidDebtCost + totalPaidInvoiceRevenue

    //Tổng doanh thu
    private float totalRevenue; // = totalPaidInvoiceRevenue + totalUnpaidInvoiceRevenue + totalPaidDebtCost + totalUncollectedRevenue - totalVoucherCost

    private String message;

    private HttpStatus httpStatus;
}
