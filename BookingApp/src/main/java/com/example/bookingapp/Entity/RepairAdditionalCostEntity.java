package com.example.bookingapp.Entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "repair_additional_costs")
public class RepairAdditionalCostEntity {
    @Id
    @Column(name = "id_additional_cost")
    private String idAdditionalCost;

    @Column(name = "name")
    private String name;

    @Column(name = "quantity")
    private Integer quantity;

    @Column(name = "price")
    private Float price;

    @Column(name = "total_price")
    private Float total_price;

    @ManyToOne
    @JoinColumn(name = "request_id")
    private RepairRequestEntity repairRequestEntity;
}
