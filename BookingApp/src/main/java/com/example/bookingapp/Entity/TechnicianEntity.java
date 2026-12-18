package com.example.bookingapp.Entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "technician")
public class TechnicianEntity extends UserEntity{
    @Column(name = "working_area")
    private String working_area;

    @Column(name = "experience_year")
    private Integer experience_year;

    //Công nợ của thợ
    @Column(name = "technician_debt")
    private Double technician_debt;

    //hiệu suất nhận đơn của thợ, mặc định ban đầu là 10
    @Column(name = "efficiency")
    private Long efficiency;

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @ManyToOne
    @JoinColumn(name = "level_id")
    private LevelEntity levelEntity;

    @ManyToOne
    @JoinColumn(name = "staff_id")
    private StaffEntity staffEntity;

    @OneToMany(mappedBy = "technicianEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE,CascadeType.PERSIST}, orphanRemoval = true)
    private List<TechnicianScheduleEntity> technicianScheduleEntityList = new ArrayList<>();

    @ManyToMany(mappedBy = "technicianEntities", fetch = FetchType.LAZY)
    private List<LocationEntity> locationEntities = new ArrayList<>();

    @ManyToMany(mappedBy = "technicianEntities" , fetch = FetchType.LAZY)
    private List<SkillEntity> skillEntities = new ArrayList<>();

    @OneToMany(mappedBy = "technicianEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<RepairRequestEntity> repairRequestEntities = new ArrayList<>();

    @OneToMany(mappedBy = "technicianEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<RatingEntity> ratingEntities = new ArrayList<>();

    @ManyToMany(mappedBy = "technicianEntities" , fetch = FetchType.LAZY)
    private List<ServiceEntity> serviceEntities = new ArrayList<>();

    @OneToMany(mappedBy = "technicianEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<TechnicianRefusedRequestEntity> technicianRefusedRequestEntities = new ArrayList<>();

    @OneToMany(mappedBy = "technicianEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<RevenueDebtEntity> revenueDebtEntities = new ArrayList<>();
}
