package com.example.bookingapp.Repository;

import com.example.bookingapp.Entity.RevenueDebtEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;

@Repository
public interface RevenueDebtRepository extends JpaRepository<RevenueDebtEntity, String> {
    @Query("""
        SELECT COALESCE(SUM(r.amount), 0)
        FROM RevenueDebtEntity r
        WHERE r.paidAt BETWEEN :dateFrom AND :dateTo
        """)
    Double getTotalPaidDebt(
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo
    );

    // Tổng công nợ đã thanh toán theo tháng
    @Query("""
    SELECT COALESCE(SUM(r.amount), 0)
    FROM RevenueDebtEntity r
    WHERE MONTH(r.paidAt) = :currentMonth
    AND YEAR(r.paidAt) = :currentYear
    """)
    Double getTotalPaidDebtOfMonth(
            @Param("currentMonth") Long currentMonth,
            @Param("currentYear") Long currentYear
    );

    // Tổng công nợ đã thanh toán theo năm
    @Query("""
    SELECT COALESCE(SUM(r.amount), 0)
    FROM RevenueDebtEntity r
    WHERE YEAR(r.paidAt) = :currentYear
    """)
    Double getTotalPaidDebtOfYear(
            @Param("currentYear") Long currentYear
    );
}
