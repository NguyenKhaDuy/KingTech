package com.example.bookingapp.Entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "repair_request")
public class RepairRequestEntity {
    @Id
    @Column(name = "id_request")
    private String id_request;

    @Column(name = "description")
    private String description;

    @Column(name = "scheduled_date")
    @DateTimeFormat(pattern = "dd-MM-yyyy")
    private LocalDate scheduled_date;

    @Column(name = "scheduled_time")
    @DateTimeFormat(pattern = "HH:mm:ss")
    private LocalTime scheduled_time;

    @Column(name = "location")
    private String location;

    @ManyToOne
    @JoinColumn(name = "customer_id")
    private CustomerEntity customerEntity;

    @ManyToOne
    @JoinColumn(name = "technician_id")
    private TechnicianEntity technicianEntity;

    @ManyToOne
    @JoinColumn(name = "service_id")
    private ServiceEntity serviceEntity;

    @OneToMany(mappedBy = "repairRequestEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST}, orphanRemoval = true)
    private List<ImageRequestEntity> imageRequestEntities = new ArrayList<>();

    @ManyToOne
    @JoinColumn(name = "status_id")
    private StatusEntity statusEntity;

    @OneToOne(mappedBy = "repairRequestEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST}, orphanRemoval = true)
    private InvoicesEntity invoicesEntity;

    @OneToMany(mappedBy = "repairRequestEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST}, orphanRemoval = true)
    private List<FeedbackEntity> feedbackEntities = new ArrayList<>();

    @OneToMany(mappedBy = "repairRequestEntity", fetch = FetchType.LAZY, cascade = {CascadeType.PERSIST, CascadeType.MERGE}, orphanRemoval = true)
    private List<TechnicianRefusedRequestEntity> technicianRefusedRequestEntities = new ArrayList<>();

    @OneToMany(mappedBy = "repairRequestEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST}, orphanRemoval = true)
    private List<RepairAdditionalCostEntity> repairAdditionalCostEntities = new ArrayList<>();

    @OneToOne(mappedBy = "repairRequestEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST}, orphanRemoval = true)
    private RatingEntity ratingEntity;

    @Column(name = "created_at")
    @DateTimeFormat(pattern = "dd-MM-yyyy HH:mm:ss")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    @DateTimeFormat(pattern = "dd-MM-yyyy HH:mm:ss")
    private LocalDateTime updated_at;
}
