package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.*;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.DTO.PromotionDTO;
import com.example.bookingapp.Models.DTO.PromotionServiceDTO;
import com.example.bookingapp.Models.Request.PromotionRequest;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Repository.PromotionServiceRepository;
import com.example.bookingapp.Repository.PromotionsRepository;
import com.example.bookingapp.Repository.ServiceRepository;
import com.example.bookingapp.Repository.StaffRepository;
import com.example.bookingapp.Services.PromotionsService;
import com.example.bookingapp.Utils.RandomIdUtils;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cglib.core.Local;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class PromotionsServiceImpl implements PromotionsService {
    @Autowired
    PromotionServiceRepository promotionServiceRepository;
    @Autowired
    PromotionsRepository promotionsRepository;
    @Autowired
    ServiceRepository serviceRepository;
    @Autowired
    ModelMapper modelMapper;
    @Autowired
    private StaffRepository staffRepository;

    @Override
    public Page<PromotionDTO> getPromotions(Integer pageNo) {
        Pageable pageable = PageRequest.of(pageNo - 1, 10);
        Page<PromotionsEntity> promotionsEntities = promotionsRepository.findAll(pageable);
        List<PromotionDTO> promotionDTOS = promotionsEntities.stream().map(promotionsEntity -> {
            PromotionDTO promotionDTO = new PromotionDTO();
            modelMapper.map(promotionsEntity, promotionDTO);
            List<PromotionServiceDTO> promotionServiceDTOS = promotionsEntity.getPromotionServiceEntities().stream().map(promotionServiceEntity -> {
                PromotionServiceDTO promotionServiceDTO = new PromotionServiceDTO();
                promotionServiceDTO.setIdPromotionService(promotionServiceEntity.getIdPromotionService());
                promotionServiceDTO.setId_service(promotionServiceEntity.getServiceEntity().getId_service());
                promotionServiceDTO.setNameService(promotionServiceEntity.getServiceEntity().getNameService());
                promotionServiceDTO.setCreated_at(promotionServiceEntity.getCreated_at());
                return promotionServiceDTO;
            }).toList();
            promotionDTO.setIdStaff(promotionsEntity.getStaffEntity().getId_user());
            promotionDTO.setStaffName(promotionsEntity.getStaffEntity().getFull_name());
            promotionDTO.setPromotionServiceDTOS(promotionServiceDTOS);
            return promotionDTO;
        }).toList();

        return new PageImpl<>(promotionDTOS, promotionsEntities.getPageable(), promotionsEntities.getTotalElements());
    }

    @Override
    public Object getPromotion(String promotionId) {
        ErrorDTO errorDTO = new ErrorDTO();
        PromotionDTO promotionDTO = new PromotionDTO();
        try {
            PromotionsEntity promotionsEntity = promotionsRepository.findById(promotionId).get();
            modelMapper.map(promotionsEntity, promotionDTO);
            List<PromotionServiceDTO> promotionServiceDTOS = promotionsEntity.getPromotionServiceEntities().stream().map(promotionServiceEntity -> {
                PromotionServiceDTO promotionServiceDTO = new PromotionServiceDTO();
                promotionServiceDTO.setIdPromotionService(promotionServiceEntity.getIdPromotionService());
                promotionServiceDTO.setId_service(promotionServiceEntity.getServiceEntity().getId_service());
                promotionServiceDTO.setNameService(promotionServiceEntity.getServiceEntity().getNameService());
                promotionServiceDTO.setCreated_at(promotionServiceEntity.getCreated_at());
                return promotionServiceDTO;
            }).toList();
            promotionDTO.setIdStaff(promotionsEntity.getStaffEntity().getId_user());
            promotionDTO.setStaffName(promotionsEntity.getStaffEntity().getFull_name());
            promotionDTO.setPromotionServiceDTOS(promotionServiceDTOS);
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not find promotion with id " + promotionId);
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
        return promotionDTO;
    }

    @Override
    public Object deletePromotion(String promotionId) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            PromotionsEntity promotionsEntity = promotionsRepository.findById(promotionId).get();
            promotionsRepository.delete(promotionsEntity);
            messageResponse.setMessage("Promotion with id " + promotionId + " deleted successfully");
            messageResponse.setHttpStatus(HttpStatus.OK);
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not find promotion with id " + promotionId);
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
        return messageResponse;
    }

    @Override
    public Object addPromotion(PromotionRequest promotionRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        StaffEntity staffEntity = staffRepository.findById(promotionRequest.getId_user()).get();
        PromotionsEntity promotionsEntity = new PromotionsEntity();
        modelMapper.map(promotionRequest, promotionsEntity);
        promotionsEntity.setIdPromotion(RandomIdUtils.generateRandomId());
        promotionsEntity.setStaffEntity(staffEntity);
        promotionsEntity.setCreated_at(LocalDateTime.now());
        promotionsEntity.setUpdated_at(LocalDateTime.now());
        promotionsEntity.setPromotionStatus(promotionRequest.getPromotionStatus());
        PromotionsEntity promotions = promotionsRepository.save(promotionsEntity);

        if (promotionRequest.getIdServices() != null && !promotionRequest.getIdServices().isEmpty()) {
            promotionRequest.getIdServices().stream().forEach(idService -> {
                ServiceEntity serviceEntity = null;
                try{
                    serviceEntity = serviceRepository.findById(idService).get();
                }catch (NoSuchElementException ex){
                    ex.printStackTrace();
                }
                PromotionServiceEntity promotionServiceEntity = new PromotionServiceEntity();
                promotionServiceEntity.setIdPromotionService(RandomIdUtils.generateRandomId());
                promotionServiceEntity.setServiceEntity(serviceEntity);
                promotionServiceEntity.setCreated_at(LocalDateTime.now());
                promotionServiceEntity.setPromotionsEntity(promotions);
                promotionServiceRepository.save(promotionServiceEntity);
            });
        }
        messageResponse.setMessage("Success");
        messageResponse.setHttpStatus(HttpStatus.OK);
        return messageResponse;
    }

    @Override
    public Object updatePromotion(PromotionRequest promotionRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        PromotionsEntity promotionsEntity = null;
        StaffEntity staffEntity = staffRepository.findById(promotionRequest.getId_user()).get();
        try {
            promotionsEntity = promotionsRepository.findById(promotionRequest.getIdPromotion()).get();
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not find promotion with id " + promotionRequest.getIdPromotion());
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
        modelMapper.map(promotionRequest, promotionsEntity);
        promotionsEntity.getPromotionServiceEntities().clear();
        promotionsEntity.setUpdated_at(LocalDateTime.now());
        promotionsEntity.setPromotionStatus(promotionRequest.getPromotionStatus());
        promotionsEntity.setStaffEntity(staffEntity);
        promotionsEntity.getPromotionServiceEntities().clear();
        if (promotionRequest.getIdServices() != null && !promotionRequest.getIdServices().isEmpty()) {
            PromotionsEntity finalPromotionsEntity = promotionsEntity;
            promotionRequest.getIdServices().stream().forEach(idService -> {
                ServiceEntity serviceEntity = null;
                try{
                    serviceEntity = serviceRepository.findById(idService).get();
                }catch (NoSuchElementException ex){
                    ex.printStackTrace();
                }
                PromotionServiceEntity promotionServiceEntity = new PromotionServiceEntity();
                promotionServiceEntity.setIdPromotionService(RandomIdUtils.generateRandomId());
                promotionServiceEntity.setServiceEntity(serviceEntity);
                promotionServiceEntity.setCreated_at(LocalDateTime.now());
                promotionServiceEntity.setPromotionsEntity(finalPromotionsEntity);
                promotionServiceRepository.save(promotionServiceEntity);
            });
        }
        promotionsRepository.save(promotionsEntity);
        messageResponse.setMessage("Success");
        messageResponse.setHttpStatus(HttpStatus.OK);
        return messageResponse;
    }

    @Override
    //mỗi 00h đêm mỗi ngày sẽ chạy
    @Scheduled(cron = "0 0 0 * * *", zone = "Asia/Ho_Chi_Minh")
    public void updateStatusPromotion() {
        List<PromotionsEntity> promotionsEntities = promotionsRepository.findAll();
        LocalDate today = LocalDate.now();
        promotionsEntities.stream().forEach(promotion -> {
            if (promotion.getPromotionStatus() == PromotionStatus.DRAFT
                    && !promotion.getStartDate().isAfter(today)
                    && !promotion.getEndDate().isBefore(today)) {

                promotion.setPromotionStatus(PromotionStatus.ACTIVE);
                promotionsRepository.save(promotion);

            }

            else if (promotion.getEndDate().isBefore(today)
                    && (promotion.getPromotionStatus() == PromotionStatus.ACTIVE
                    || promotion.getPromotionStatus() == PromotionStatus.DRAFT
                    || promotion.getPromotionStatus() == PromotionStatus.PAUSED)) {

                promotion.setPromotionStatus(PromotionStatus.EXPIRED);
                promotionsRepository.save(promotion);
            }
        });
    }
}
