package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.NotificationTypeEntity;
import com.example.bookingapp.Entity.NotificationsEntity;
import com.example.bookingapp.Entity.StaffEntity;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Models.DTO.NotificationDTO;
import com.example.bookingapp.Models.Request.NotificationRequest;
import com.example.bookingapp.Repository.NotificationRepository;
import com.example.bookingapp.Repository.NotificationTypeRepository;
import com.example.bookingapp.Repository.StaffRepository;
import com.example.bookingapp.Services.NotificationService;
import com.example.bookingapp.Utils.RandomIdUtils;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class NotificationServiceImpl implements NotificationService {
    @Autowired
    NotificationRepository notificationRepository;
    @Autowired
    ModelMapper modelMapper;
    @Autowired
    NotificationTypeRepository notificationTypeRepository;
    @Autowired
    StaffRepository staffRepository;
    @Override
    public Page<NotificationDTO> getAll(Integer pageNo) {
        Pageable pageable = PageRequest.of(pageNo - 1, 10);
        Page<NotificationsEntity> notificationsEntities = notificationRepository.findAllByOrderByCreatedAtDesc(pageable);
        List<NotificationDTO> notificationDTOS = notificationsEntities.stream().map(notificationsEntity -> {
            NotificationDTO notificationDTO = new NotificationDTO();
            if (notificationsEntity.getNotificationTypeEntity() != null){
                notificationDTO.setType(notificationsEntity.getNotificationTypeEntity().getType());
                notificationDTO.setId_type(notificationsEntity.getNotificationTypeEntity().getId());
            }
            notificationDTO.setCreated_at(notificationsEntity.getCreatedAt());
            modelMapper.map(notificationsEntity, notificationDTO);
            if (notificationsEntity.getStaffEntity() != null){
                notificationDTO.setIdStaff(notificationsEntity.getStaffEntity().getFull_name());
                notificationDTO.setStaffName(notificationsEntity.getStaffEntity().getFull_name());
            }
            return notificationDTO;
        }).toList();
        return new PageImpl<>(notificationDTOS, notificationsEntities.getPageable(), notificationsEntities.getTotalElements());
    }

    @Override
    public Object detailNotification(String id_notify) {
        ErrorDTO errorDTO = new ErrorDTO();
        try {
            NotificationsEntity notificationsEntity = notificationRepository.findById(id_notify).get();
            NotificationDTO notificationDTO = new NotificationDTO();
            modelMapper.map(notificationsEntity, notificationDTO);
            if (notificationsEntity.getStaffEntity() != null){
                notificationDTO.setIdStaff(notificationsEntity.getStaffEntity().getFull_name());
                notificationDTO.setStaffName(notificationsEntity.getStaffEntity().getFull_name());
            }
            return notificationDTO;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found notify");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object deleteNotification(String id_notify) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            NotificationsEntity notificationsEntity = notificationRepository.findById(id_notify).get();
            notificationRepository.delete(notificationsEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found notify");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object createNotification(NotificationRequest notificationRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        StaffEntity staffEntity = staffRepository.findById(notificationRequest.getIdStaff()).get();
        try {
            NotificationTypeEntity notificationTypeEntity = notificationTypeRepository.findById(notificationRequest.getId_type()).get();
            NotificationsEntity notificationsEntity = new NotificationsEntity();
            modelMapper.map(notificationRequest, notificationsEntity);
            notificationsEntity.setId_notify(RandomIdUtils.generateRandomId());
            notificationsEntity.setNotificationTypeEntity(notificationTypeEntity);
            notificationsEntity.setStaffEntity(staffEntity);
            notificationsEntity.setCreatedAt(LocalDateTime.now());
            notificationsEntity.setUpdated_at(LocalDateTime.now());
            notificationRepository.save(notificationsEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (Exception ex){
            errorDTO.setMessage("Fail");
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            return errorDTO;
        }
    }

    @Override
    public Object updateNotification(NotificationRequest notificationRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            NotificationTypeEntity notificationTypeEntity = notificationTypeRepository.findById(notificationRequest.getId_type()).get();
            NotificationsEntity notificationsEntity = notificationRepository.findById(notificationRequest.getId_notify()).get();
            modelMapper.map(notificationRequest, notificationsEntity);
            notificationsEntity.setNotificationTypeEntity(notificationTypeEntity);
            notificationsEntity.setUpdated_at(LocalDateTime.now());
            notificationRepository.save(notificationsEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found notification");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }
}
