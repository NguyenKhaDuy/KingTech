package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.ServiceEntity;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Models.DTO.ServiceDTO;
import com.example.bookingapp.Models.Request.ServiceRequest;
import com.example.bookingapp.Repository.ServiceRepository;
import com.example.bookingapp.Services.ServiceService;
import com.example.bookingapp.Utils.ConvertByteToBase64;
import com.example.bookingapp.Utils.RandomIdUtils;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class ServiceServiceImpl implements ServiceService {
    @Autowired
    ServiceRepository serviceRepository;
    @Autowired
    ModelMapper modelMapper;
    @Override
    public Page<ServiceDTO> getAll(Integer pageNo) {
        Pageable pageable = PageRequest.of(pageNo - 1, 10);
        Page<ServiceEntity> serviceEntities = serviceRepository.findAll(pageable);
        List<ServiceDTO> serviceDTOS = serviceEntities.stream().map(serviceEntity -> {
            ServiceDTO serviceDTO = new ServiceDTO();
            modelMapper.map(serviceEntity, serviceDTO);
            serviceDTO.setIcon(ConvertByteToBase64.toBase64(serviceEntity.getIcon()));
            return serviceDTO;
        }).toList();
        return new PageImpl<>(serviceDTOS, serviceEntities.getPageable(), serviceEntities.getTotalElements());
    }

    @Override
    public List<ServiceDTO> getAll() {
        List<ServiceEntity> serviceEntities = serviceRepository.findAll();
        List<ServiceDTO> serviceDTOS = serviceEntities.stream().map(serviceEntity -> {
            ServiceDTO serviceDTO = new ServiceDTO();
            modelMapper.map(serviceEntity, serviceDTO);
            serviceDTO.setIcon(ConvertByteToBase64.toBase64(serviceEntity.getIcon()));
            return serviceDTO;
        }).toList();
        return serviceDTOS;
    }

    @Override
    public Object getById(String id_service) {
        ServiceDTO serviceDTO = new ServiceDTO();
        try{
            ServiceEntity serviceEntity = serviceRepository.findById(id_service).get();
            modelMapper.map(serviceEntity, serviceDTO);
            serviceDTO.setIcon(ConvertByteToBase64.toBase64(serviceEntity.getIcon()));
        }catch (NoSuchElementException ex){
            ErrorDTO errorDTO = new ErrorDTO();
            errorDTO.setMessage(ex.getMessage());
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
        return serviceDTO;
    }

    @Override
    public Object createService(ServiceRequest serviceRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            ServiceEntity serviceEntity = new ServiceEntity();
            modelMapper.map(serviceRequest, serviceEntity);
            serviceEntity.setIcon(serviceRequest.getIcon().getBytes());
            serviceEntity.setId_service(RandomIdUtils.generateRandomId());
            serviceEntity.setCreated_at(LocalDateTime.now());
            serviceEntity.setUpdated_at(LocalDateTime.now());
            serviceRepository.save(serviceEntity);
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
    public Object updateService(ServiceRequest serviceRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            ServiceEntity serviceEntity = serviceRepository.findById(serviceRequest.getId_service()).get();
            modelMapper.map(serviceRequest, serviceEntity);
            try {
                serviceEntity.setIcon(serviceRequest.getIcon().getBytes());
            } catch (IOException e) {
                throw new RuntimeException(e);
            }
            serviceEntity.setUpdated_at(LocalDateTime.now());
            serviceRepository.save(serviceEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found service");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object deleteService(String id_service) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            ServiceEntity serviceEntity = serviceRepository.findById(id_service).get();
            serviceRepository.delete(serviceEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found service");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }
}
