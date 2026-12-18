package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.OtpVerificationEntity;
import com.example.bookingapp.Entity.RoleEntity;
import com.example.bookingapp.Entity.StatusEntity;
import com.example.bookingapp.Entity.UserEntity;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.Request.DeleteOtpRequest;
import com.example.bookingapp.Models.Request.OtpVerificationRequest;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Models.DTO.OtpVerificationDTO;
import com.example.bookingapp.Models.DTO.UserDTO;
import com.example.bookingapp.Models.Request.DeleteRequest;
import com.example.bookingapp.Repository.OtpVerificationRepository;
import com.example.bookingapp.Repository.StatusRepository;
import com.example.bookingapp.Repository.UserRepository;
import com.example.bookingapp.Services.OtpVerificationService;
import com.example.bookingapp.Utils.RandomIdUtils;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class OtpVerificationServiceImpl implements OtpVerificationService {
    @Autowired
    OtpVerificationRepository otpVerificationRepository;
    @Autowired
    StatusRepository statusRepository;
    @Autowired
    UserRepository userRepository;
    @Autowired
    ModelMapper modelMapper;
    @Override
    public Page<OtpVerificationDTO> getAll(Integer pageNo) {
        Pageable pageable = PageRequest.of(pageNo - 1, 10, Sort.by("id").descending());
        Page<OtpVerificationEntity> otpVerificationEntities = otpVerificationRepository.findAll(pageable);
        List<OtpVerificationDTO> otpVerificationDTOS = otpVerificationEntities.stream().map(otpVerificationEntity -> {
            OtpVerificationDTO otpVerificationDTO = new OtpVerificationDTO();
            UserDTO userDTO = new UserDTO();
            modelMapper.map(otpVerificationEntity, otpVerificationDTO);
            otpVerificationDTO.setId_otp(otpVerificationEntity.getId());
            otpVerificationDTO.setStatus(otpVerificationEntity.getStatusEntity().getNameStatus());

            //Lấy ra user đã dùng otp

            UserEntity userEntity = otpVerificationEntity.getUserEntity();
            if(userEntity != null){
                modelMapper.map(userEntity, userDTO);
                for (RoleEntity roleEntity : userEntity.getRoleEntities()){
                    userDTO.getRole_name().add(roleEntity.getRoleName());
                }
                otpVerificationDTO.setUserDTO(userDTO);
            }
            return otpVerificationDTO;
        }).toList();
        return new PageImpl<>(otpVerificationDTOS, otpVerificationEntities.getPageable(), otpVerificationEntities.getTotalElements());
    }

    @Override
    public Object detailOtp(String id_otp) {
        ErrorDTO errorDTO = new ErrorDTO();
        try {
            OtpVerificationEntity otpVerificationEntity = otpVerificationRepository.findById(id_otp).get();
            OtpVerificationDTO otpVerificationDTO = new OtpVerificationDTO();
            UserDTO userDTO = new UserDTO();
            modelMapper.map(otpVerificationEntity, otpVerificationDTO);
            otpVerificationDTO.setStatus(otpVerificationEntity.getStatusEntity().getNameStatus());
            otpVerificationDTO.setId_otp(otpVerificationEntity.getId());
            //Lấy ra user đã dùng otp
            UserEntity userEntity = otpVerificationEntity.getUserEntity();
            modelMapper.map(userEntity, userDTO);
            for (RoleEntity roleEntity : userEntity.getRoleEntities()){
                userDTO.getRole_name().add(roleEntity.getRoleName());
            }
            otpVerificationDTO.setUserDTO(userDTO);
            return otpVerificationDTO;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found otp");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object deleteOtp(DeleteOtpRequest deleteRequest) {
        MessageResponse messageResponse = new MessageResponse();
        if (deleteRequest.getId() != null){
            otpVerificationRepository.deleteAllById(deleteRequest.getId());
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
        }else{
            messageResponse.setMessage("id otp can not null");
            messageResponse.setHttpStatus(HttpStatus.BAD_REQUEST);
        }
        return messageResponse;
    }

    @Override
    public Object updateOtp(OtpVerificationRequest otpVerificationRequest) {
        OtpVerificationEntity otpVerification = otpVerificationRepository.findById(otpVerificationRequest.getId()).get();
        try {
            StatusEntity statusEntity = statusRepository.findByNameStatus(otpVerificationRequest.getName_status());
            otpVerification.setStatusEntity(statusEntity);
//            if(otpVerificationRequest.getId_user() != null){
//                UserEntity userEntity = userRepository.findById(otpVerificationRequest.getId_user()).get();
//                otpVerification.setUserEntity(userEntity);
//            }
//            otpVerification.setEmail(otpVerificationRequest.getEmail());
//            otpVerification.setCreated_at(LocalDateTime.now());
//            otpVerification.setExpires_at(otpVerificationRequest.getExpires_at());
//            otpVerification.setUpdated_at(LocalDateTime.now());
            UserEntity userEntity = userRepository.findById(otpVerificationRequest.getId_user()).get();
            otpVerification.setUserEntity(userEntity);
            otpVerificationRepository.save(otpVerification);
            MessageResponse messageResponse = new MessageResponse();
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex)
        {
            ErrorDTO errorDTO = new ErrorDTO();
            errorDTO.setMessage("Can not found status");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object saveOtp(OtpVerificationRequest otpVerificationRequest) {
        OtpVerificationEntity otpVerification = new OtpVerificationEntity();
        try {
            StatusEntity statusEntity = statusRepository.findByNameStatus(otpVerificationRequest.getName_status());
            otpVerification.setId(RandomIdUtils.generateRandomId());
            otpVerification.setOtp_code(otpVerificationRequest.getOtpCode());
            otpVerification.setStatusEntity(statusEntity);
            if(otpVerificationRequest.getId_user() != null){
                UserEntity userEntity = userRepository.findById(otpVerificationRequest.getId_user()).get();
                otpVerification.setUserEntity(userEntity);
            }
            otpVerification.setId(RandomIdUtils.generateRandomId());
            otpVerification.setEmail(otpVerificationRequest.getEmail());
            otpVerification.setCreatedAt(LocalDateTime.now());
            otpVerification.setExpires_at(otpVerificationRequest.getExpires_at());
            otpVerification.setUpdated_at(LocalDateTime.now());
            otpVerificationRepository.save(otpVerification);
            MessageResponse messageResponse = new MessageResponse();
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex)
        {
            ErrorDTO errorDTO = new ErrorDTO();
            errorDTO.setMessage("Can not found status");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public List<OtpVerificationDTO> getByEmail(String email) {
        List<OtpVerificationEntity> otpVerificationEntities = otpVerificationRepository.findByEmailOrderByCreatedAtDesc(email);
        List<OtpVerificationDTO> otpVerificationDTOS = new ArrayList<>();
        for (OtpVerificationEntity otpVerificationEntity : otpVerificationEntities){
            OtpVerificationDTO otpVerificationDTO = new OtpVerificationDTO();
            if(otpVerificationEntity.getUserEntity() != null){
                UserDTO userDTO = new UserDTO();
                for (RoleEntity roleEntity : otpVerificationEntity.getUserEntity().getRoleEntities()){
                    userDTO.getRole_name().add(roleEntity.getRoleName());
                }
                modelMapper.map(otpVerificationEntity.getUserEntity(), userDTO);
            }
            modelMapper.map(otpVerificationEntity, otpVerificationDTO);
            otpVerificationDTO.setId_otp(otpVerificationEntity.getId());
            otpVerificationDTOS.add(otpVerificationDTO);
        }
        return otpVerificationDTOS;
    }
}
