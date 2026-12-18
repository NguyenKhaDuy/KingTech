package com.example.bookingapp.Entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "notifications")
public class NotificationsEntity {
    @Id
    @Column(name = "id_notify")
    private String id_notify;

    @Column(name = "title")
    private String title;

    @Column(name = "message")
    private String message;

    @OneToMany(mappedBy = "notificationsEntity", cascade = {CascadeType.MERGE, CascadeType.PERSIST}, fetch = FetchType.LAZY, orphanRemoval = true )
    private List<NotificationUserEntity> notificationUserEntities = new ArrayList<>();

    @ManyToOne
    @JoinColumn(name = "type_id")
    private NotificationTypeEntity notificationTypeEntity;

    @ManyToOne
    @JoinColumn(name = "staff_id")
    private StaffEntity staffEntity;

    @Column(name = "created_at")
    @DateTimeFormat(pattern = "dd-MM-yyyy HH:mm:ss")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    @DateTimeFormat(pattern = "dd-MM-yyyy HH:mm:ss")
    private LocalDateTime updated_at;
}
