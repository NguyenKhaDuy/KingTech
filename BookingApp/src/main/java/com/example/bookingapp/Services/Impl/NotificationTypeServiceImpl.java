package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.LevelEntity;
import com.example.bookingapp.Entity.NotificationTypeEntity;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.DTO.LevelDTO;
import com.example.bookingapp.Models.DTO.NotificationTypeDTO;
import com.example.bookingapp.Models.Request.NotificationTypeRequest;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Repository.NotificationTypeRepository;
import com.example.bookingapp.Services.NotificationTypeService;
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
public class NotificationTypeServiceImpl implements NotificationTypeService {
    @Autowired
    NotificationTypeRepository notificationTypeRepository;
    @Autowired
    ModelMapper modelMapper;
    @Override
    public Page<NotificationTypeDTO> getAll(Integer pageNo) {
        Pageable pageable = PageRequest.of(pageNo - 1, 10);
        Page<NotificationTypeEntity> notificationTypeEntities  = notificationTypeRepository.findAll(pageable);
        List<NotificationTypeDTO> notificationTypeDTOS = notificationTypeEntities.stream().map(notificationTypeEntity -> {
            NotificationTypeDTO notificationTypeDTO = new NotificationTypeDTO();
            notificationTypeDTO.setId(notificationTypeEntity.getId());
            notificationTypeDTO.setDescription(notificationTypeEntity.getDescription());
            notificationTypeDTO.setCreated_at(notificationTypeEntity.getCreated_at());
            notificationTypeDTO.setUpdated_at(notificationTypeEntity.getUpdated_at());
            notificationTypeDTO.setType(notificationTypeEntity.getType());
            return notificationTypeDTO;
        }).toList();
        return new PageImpl<>(notificationTypeDTOS, notificationTypeEntities.getPageable(), notificationTypeEntities.getTotalElements());
    }

    @Override
    public List<NotificationTypeDTO> getAll() {
        List<NotificationTypeEntity> notificationTypeEntities  = notificationTypeRepository.findAll();
        List<NotificationTypeDTO> notificationTypeDTOS = notificationTypeEntities.stream().map(notificationTypeEntity -> {
            NotificationTypeDTO notificationTypeDTO = new NotificationTypeDTO();
            notificationTypeDTO.setId(notificationTypeEntity.getId());
            notificationTypeDTO.setDescription(notificationTypeEntity.getDescription());
            notificationTypeDTO.setCreated_at(notificationTypeEntity.getCreated_at());
            notificationTypeDTO.setUpdated_at(notificationTypeEntity.getUpdated_at());
            notificationTypeDTO.setType(notificationTypeEntity.getType());
            return notificationTypeDTO;
        }).toList();
        return notificationTypeDTOS;
    }

    @Override
    public Object detailNotifyType(String id_type) {
        ErrorDTO errorDTO = new ErrorDTO();
        try{
            NotificationTypeEntity notificationTypeEntity = notificationTypeRepository.findById(id_type).get();
            NotificationTypeDTO notificationTypeDTO = new NotificationTypeDTO();
            notificationTypeDTO.setId(notificationTypeEntity.getId());
            notificationTypeDTO.setDescription(notificationTypeEntity.getDescription());
            notificationTypeDTO.setCreated_at(notificationTypeEntity.getCreated_at());
            notificationTypeDTO.setUpdated_at(notificationTypeEntity.getUpdated_at());
            notificationTypeDTO.setType(notificationTypeEntity.getType());
            return notificationTypeDTO;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found notification type");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object createNotifyType(NotificationTypeRequest notificationTypeRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            NotificationTypeEntity notificationTypeEntity = new NotificationTypeEntity();
            modelMapper.map(notificationTypeRequest, notificationTypeEntity);
            notificationTypeEntity.setId(RandomIdUtils.generateRandomId());
            notificationTypeEntity.setCreated_at(LocalDateTime.now());
            notificationTypeEntity.setUpdated_at(LocalDateTime.now());
            notificationTypeRepository.save(notificationTypeEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (Exception ex){
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            errorDTO.setMessage("Fail");
            return errorDTO;
        }
    }

    @Override
    public Object updateNotifyType(NotificationTypeRequest notificationTypeRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            NotificationTypeEntity notificationTypeEntity = notificationTypeRepository.findById(notificationTypeRequest.getId()).get();
            modelMapper.map(notificationTypeRequest, notificationTypeEntity);
            notificationTypeEntity.setUpdated_at(LocalDateTime.now());
            notificationTypeRepository.save(notificationTypeEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found notification type");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object deleteNotifyType(String id_type) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            NotificationTypeEntity notificationTypeEntity = notificationTypeRepository.findById(id_type).get();
            notificationTypeRepository.delete(notificationTypeEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found notification type");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }
}
