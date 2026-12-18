package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.*;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.DTO.RoleDTO;
import com.example.bookingapp.Models.DTO.StaffDTO;
import com.example.bookingapp.Models.Request.AvatarRequest;
import com.example.bookingapp.Models.Request.RegisterStaffRequest;
import com.example.bookingapp.Models.Request.UpdateProfileStaff;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Repository.RoleRepository;
import com.example.bookingapp.Repository.StaffRepository;
import com.example.bookingapp.Repository.StatusRepository;
import com.example.bookingapp.Services.StaffService;
import com.example.bookingapp.Utils.ConvertByteToBase64;
import com.example.bookingapp.Utils.RandomIdUtils;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.config.ScheduledTaskHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import javax.management.relation.Role;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class StaffServiceImpl implements StaffService {
    @Autowired
    StaffRepository staffRepository;
    @Autowired
    ModelMapper modelMapper;
    @Autowired
    StatusRepository statusRepository;
    @Autowired
    RoleRepository roleRepository;
    @Autowired
    PasswordEncoder passwordEncoder;


    @Override
    public Page<StaffDTO> getAllStaff(Integer pageNo) {
        Pageable pageable = PageRequest.of(pageNo - 1, 10);
        Page<StaffEntity> staffEntities = staffRepository.findAll(pageable);
        List<StaffDTO> staffDTOS = staffEntities.stream().map(staffEntity -> {
            StaffDTO staffDTO = new StaffDTO();
            modelMapper.map(staffEntity, staffDTO);
            staffDTO.setAvatarBase64(ConvertByteToBase64.toBase64(staffEntity.getAvatar()));
            staffDTO.setStatus_staff(staffEntity.getStatusEntity().getNameStatus());

            List<RoleDTO> roleDTOS = staffEntity.getRoleEntities().stream().map(roleEntity -> {
                RoleDTO roleDTO = new RoleDTO();
                modelMapper.map(roleEntity, roleDTO);
                roleDTO.setRole_name(roleEntity.getRoleName());
                return roleDTO;
            }).toList();
            staffDTO.setRoleDTOS(roleDTOS);

            return staffDTO;
        }).toList();
        return new PageImpl<>(staffDTOS, staffEntities.getPageable(), staffEntities.getTotalElements());
    }

    @Override
    public Object getStaffById(String idStaff) {
        ErrorDTO errorDTO = new ErrorDTO();
        StaffEntity staffEntity = null;
        try {
            staffEntity = staffRepository.findById(idStaff).get();
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found staff");
            errorDTO.setHttpStatus((HttpStatus.NOT_FOUND));
            return errorDTO;
        }
        StaffDTO staffDTO = new StaffDTO();
        modelMapper.map(staffEntity, staffDTO);
        staffDTO.setId_user(staffEntity.getId_user());
        staffDTO.setAvatarBase64(ConvertByteToBase64.toBase64(staffEntity.getAvatar()));
        staffDTO.setStatus_staff(staffEntity.getStatusEntity().getNameStatus());
        List<RoleDTO> roleDTOS = staffEntity.getRoleEntities().stream().map(roleEntity -> {
            RoleDTO roleDTO = new RoleDTO();
            modelMapper.map(roleEntity, roleDTO);
            roleDTO.setRole_name(roleEntity.getRoleName());
            return roleDTO;
        }).toList();
        staffDTO.setRoleDTOS(roleDTOS);
        return staffDTO;
    }

    @Override
    public Object addStaff(RegisterStaffRequest registerStaffRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        StatusEntity statusEntity = null;
        RoleEntity roleEntity = null;
        try{
            statusEntity = statusRepository.findById(registerStaffRequest.getStatus_id()).get();
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found status");
            errorDTO.setHttpStatus((HttpStatus.NOT_FOUND));
            return errorDTO;
        }
        try{
            roleEntity = roleRepository.findById(registerStaffRequest.getIdRole()).get();
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found status");
            errorDTO.setHttpStatus((HttpStatus.NOT_FOUND));
            return errorDTO;
        }
        StaffEntity staffEntity = new StaffEntity();
        modelMapper.map(registerStaffRequest, staffEntity);
        staffEntity.setId_user(RandomIdUtils.generateRandomId());
        staffEntity.setStatusEntity(statusEntity);
        staffEntity.setCreatedAt(LocalDateTime.now());
        staffEntity.setUpdatedAt(LocalDateTime.now());
        staffEntity.getRoleEntities().add(roleEntity);
        staffEntity.setCreated_at(LocalDateTime.now());
        staffEntity.setUpdated_at(LocalDateTime.now());
        staffEntity.setStatusAccount(registerStaffRequest.getStatusAccount());
        staffEntity.setPassword(passwordEncoder.encode(registerStaffRequest.getPassword()));
        staffRepository.save(staffEntity);

        roleEntity.getUserEntities().add(staffEntity);
        roleRepository.save(roleEntity);

        messageResponse.setMessage("Staff added successfully");
        messageResponse.setHttpStatus(HttpStatus.OK);
        return messageResponse;
    }

    @Override
    public Object updateProfile(UpdateProfileStaff updateProfileStaff) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        StaffEntity staffEntity = null;
        try {
            staffEntity = staffRepository.findById(updateProfileStaff.getStaffId()).get();
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found staff");
            errorDTO.setHttpStatus((HttpStatus.NOT_FOUND));
            return errorDTO;
        }
        staffEntity.setUpdatedAt(LocalDateTime.now());
        staffEntity.setFull_name(updateProfileStaff.getFull_name());
        staffEntity.setPhone_number(updateProfileStaff.getPhone_number());
        staffEntity.setAddress(updateProfileStaff.getAddress());
        staffEntity.setDob(updateProfileStaff.getDob());
        staffEntity.setGender(updateProfileStaff.getGender());
        staffRepository.save(staffEntity);
        messageResponse.setMessage("Profile updated successfully");
        messageResponse.setHttpStatus(HttpStatus.OK);
        return messageResponse;
    }

    @Override
    public Object deleteStaff(String idStaff) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        StaffEntity staffEntity = null;
        try {
            staffEntity = staffRepository.findById(idStaff).get();
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found staff");
            errorDTO.setHttpStatus((HttpStatus.NOT_FOUND));
            return errorDTO;
        }
        staffRepository.delete(staffEntity);
        messageResponse.setMessage("Staff deleted successfully");
        messageResponse.setHttpStatus(HttpStatus.OK);

        return messageResponse;
    }

    @Override
    public Object UpdateStaff(RegisterStaffRequest registerStaffRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        StaffEntity staffEntity = null;
        RoleEntity roleEntity = null;
        try {
            staffEntity = staffRepository.findById(registerStaffRequest.getIdStaff()).get();
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found staff");
            errorDTO.setHttpStatus((HttpStatus.NOT_FOUND));
            return errorDTO;
        }
        StatusEntity statusEntity = null;
        try{
            statusEntity = statusRepository.findById(registerStaffRequest.getStatus_id()).get();
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found status");
            errorDTO.setHttpStatus((HttpStatus.NOT_FOUND));
            return errorDTO;
        }
        try{
            roleEntity = roleRepository.findById(registerStaffRequest.getIdRole()).get();
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found role");
            errorDTO.setHttpStatus((HttpStatus.NOT_FOUND));
            return errorDTO;
        }
        modelMapper.map(registerStaffRequest, staffEntity);
        staffEntity.setStatusEntity(statusEntity);
        staffEntity.setCreatedAt(LocalDateTime.now());
        staffEntity.setUpdatedAt(LocalDateTime.now());
        staffEntity.setStatusAccount(registerStaffRequest.getStatusAccount());
        staffEntity.getRoleEntities().clear();
        staffEntity.getRoleEntities().add(roleEntity);
        staffRepository.save(staffEntity);

        messageResponse.setMessage("Staff updated successfully");
        messageResponse.setHttpStatus(HttpStatus.OK);
        return messageResponse;
    }

    @Override
    public Object updateAvatar(AvatarRequest avatarRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try{
            StaffEntity staffEntity = staffRepository.findById(avatarRequest.getId_user()).get();
            try {
                staffEntity.setAvatar(avatarRequest.getAvatar().getBytes());
                staffEntity.setUpdated_at(LocalDateTime.now());
            } catch (IOException e) {
                errorDTO.setMessage("Can not convert mutipartfile to byte");
                errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
                return errorDTO;
            }
            staffRepository.save(staffEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found user");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }
}
