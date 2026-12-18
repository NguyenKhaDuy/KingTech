package com.example.bookingapp.Entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "staff")
public class StaffEntity extends UserEntity{
    @Column(name = "position")
    private String position;

    @Column(name = "department")
    private String department;

    @Column(name = "hired_at")
    @DateTimeFormat(pattern = "dd/MM/yyyy")
    private LocalDate hiredAt;

    @Column(name = "created_at")
    @DateTimeFormat(pattern = "dd/MM/yyyy HH:mm:ss")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    @DateTimeFormat(pattern = "dd/MM/yyyy HH:mm:ss")
    private LocalDateTime updatedAt;

    @ManyToOne
    @JoinColumn(name = "status_id")
    private StatusEntity statusEntity;

    @OneToMany(mappedBy = "staffEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<FeedbackEntity> feedbackEntities = new ArrayList<>();

    @OneToMany(mappedBy = "staffEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<TechnicianEntity> technicianEntities = new ArrayList<>();

    @OneToMany(mappedBy = "staffEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<NotificationsEntity> notificationsEntities = new ArrayList<>();

    @OneToMany(mappedBy = "staffEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<AiKnowledgeEntity> aiKnowledgeEntities = new ArrayList<>();

    @OneToMany(mappedBy = "staffEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<AiIntentEntity> aiIntentEntities = new ArrayList<>();

    @OneToMany(mappedBy = "staffEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<AiIntentExampleEntity> aiIntentExampleEntities = new ArrayList<>();

    @OneToMany(mappedBy = "staffEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<LocationEntity> locationEntities = new ArrayList<>();

    @OneToMany(mappedBy = "staffEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<PromotionsEntity> promotionsEntities = new ArrayList<>();

    @OneToMany(mappedBy = "staffEntity", fetch = FetchType.LAZY, cascade = {CascadeType.MERGE, CascadeType.PERSIST})
    private List<VouchersEntity> vouchersEntities = new ArrayList<>();
}
