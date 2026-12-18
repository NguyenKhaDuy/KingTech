package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.CustomerEntity;
import com.example.bookingapp.Entity.RatingEntity;
import com.example.bookingapp.Entity.RepairRequestEntity;
import com.example.bookingapp.Entity.TechnicianEntity;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Models.DTO.RatingDTO;
import com.example.bookingapp.Models.Request.RatingRequest;
import com.example.bookingapp.Repository.CustomerRepository;
import com.example.bookingapp.Repository.RatingRepository;
import com.example.bookingapp.Repository.RepairRequestRepository;
import com.example.bookingapp.Repository.TechnicianRepository;
import com.example.bookingapp.Services.RatingService;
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

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class RatingServiceImpl implements RatingService {
    @Autowired
    RatingRepository ratingRepository;

    @Autowired
    TechnicianRepository technicianRepository;

    @Autowired
    CustomerRepository customerRepository;

    @Autowired
    ModelMapper modelMapper;

    @Autowired
    RepairRequestRepository repairRequestRepository;

    @Override
    public Object getAllRatingsByTechnician(Integer pageNo, String id_technician) {
        Pageable pageable = PageRequest.of(pageNo - 1, 10);
        try {
            TechnicianEntity technicianEntity = technicianRepository.findById(id_technician).get();
            Page<RatingEntity> ratingEntities = ratingRepository.findByTechnicianEntity(technicianEntity, pageable);
            List<RatingDTO> ratingDTOS = ratingEntities.stream().map(ratingEntity -> {
                RatingDTO ratingDTO = new RatingDTO();
                modelMapper.map(ratingEntity, ratingDTO);
                ratingDTO.setId_user(ratingEntity.getCustomerEntity().getId_user());
                ratingDTO.setFull_name(ratingEntity.getCustomerEntity().getFull_name());
                ratingDTO.setAvatarBase64(ConvertByteToBase64.toBase64(ratingEntity.getCustomerEntity().getAvatar()));
                return ratingDTO;
            }).toList();
            return new PageImpl<>(ratingDTOS, ratingEntities.getPageable(), ratingEntities.getTotalElements());
        }catch (NoSuchElementException ex){
            ErrorDTO errorDTO = new ErrorDTO();
            errorDTO.setMessage(ex.getMessage());
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object createRatingTechnician(RatingRequest ratingRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try{
            TechnicianEntity technicianEntity = technicianRepository.findById(ratingRequest.getTechnician_id()).get();
            CustomerEntity customerEntity = customerRepository.findById(ratingRequest.getCustomer_id()).get();
            RepairRequestEntity repairRequestEntity = repairRequestRepository.findById(ratingRequest.getRequest_id()).get();
            RatingEntity ratingEntity = new RatingEntity();
            ratingEntity.setId_rating(RandomIdUtils.generateRandomId());
            ratingEntity.setComment(ratingRequest.getComment());
            ratingEntity.setStars(ratingRequest.getStars());
            ratingEntity.setTechnicianEntity(technicianEntity);
            ratingEntity.setCustomerEntity(customerEntity);
            ratingEntity.setRepairRequestEntity(repairRequestEntity);
            ratingEntity.setCreated_at(LocalDateTime.now());
            ratingEntity.setUpdated_at(LocalDateTime.now());
            ratingRepository.save(ratingEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found techinician");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object deleteRating(String id_rating) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try{
            RatingEntity ratingEntity = ratingRepository.findById(id_rating).get();
            ratingRepository.delete(ratingEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found rating");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public List<RatingDTO> getRantingOutstanding() {
        List<RatingEntity> ratingEntities = ratingRepository.findAll();
        List<RatingDTO> ratingDTOS = ratingEntities.stream().map(ratingEntity -> {
            RatingDTO ratingDTO = new RatingDTO();
            if (ratingEntity.getStars() == 5){
                modelMapper.map(ratingEntity, ratingDTO);
                ratingDTO.setId_user(ratingEntity.getCustomerEntity().getId_user());
                ratingDTO.setFull_name(ratingEntity.getCustomerEntity().getFull_name());
                ratingDTO.setAvatarBase64(ConvertByteToBase64.toBase64(ratingEntity.getCustomerEntity().getAvatar()));
            }
            return ratingDTO;
        }).toList();
        return ratingDTOS;
    }
}
