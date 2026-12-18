package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.RoleEntity;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Models.DTO.RoleDTO;
import com.example.bookingapp.Models.Request.RoleRequest;
import com.example.bookingapp.Repository.RoleRepository;
import com.example.bookingapp.Services.RoleService;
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
public class RoleServiceImpl implements RoleService {
    @Autowired
    RoleRepository roleRepository;
    @Autowired
    ModelMapper modelMapper;
    @Override
    public Page<RoleDTO> getAll(Integer pageNo) {
        Pageable pageable = PageRequest.of(pageNo - 1, 10);
        Page<RoleEntity> roleEntities = roleRepository.findAll(pageable);
        List<RoleDTO> roleDTOS = roleEntities.stream().map(roleEntity -> {
            RoleDTO roleDTO = new RoleDTO();
            roleDTO.setRole_name(roleEntity.getRoleName());
            modelMapper.map(roleEntity, roleDTO);
            return roleDTO;
        }).toList();
        return new PageImpl<>(roleDTOS, roleEntities.getPageable(), roleEntities.getTotalElements());
    }

    @Override
    public List<RoleDTO> getAll() {
        List<RoleEntity> roleEntities = roleRepository.findAll();
        List<RoleDTO> roleDTOS = roleEntities.stream().map(roleEntity -> {
            RoleDTO roleDTO = new RoleDTO();
            roleDTO.setRole_name(roleEntity.getRoleName());
            modelMapper.map(roleEntity, roleDTO);
            return roleDTO;
        }).toList();
        return roleDTOS;
    }

    @Override
    public Object detailRole(String id_role) {
        ErrorDTO errorDTO = new ErrorDTO();
        try{
            RoleEntity roleEntity = roleRepository.findById(id_role).get();
            RoleDTO roleDTO = new RoleDTO();
            modelMapper.map(roleEntity, roleDTO);
            return roleDTO;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found role");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object createRole(RoleRequest roleRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            RoleEntity roleEntity = new RoleEntity();
            roleEntity.setId_role(RandomIdUtils.generateRandomId());
            roleEntity.setRoleName(roleRequest.getRole_name());
            roleEntity.setCreated_at(LocalDateTime.now());
            roleEntity.setUpdated_at(LocalDateTime.now());
            roleRepository.save(roleEntity);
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
    public Object updateRole(RoleRequest roleRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            RoleEntity roleEntity = roleRepository.findById(roleRequest.getId_role()).get();
            modelMapper.map(roleRequest, roleEntity);
            roleEntity.setRoleName(roleRequest.getRole_name());
            roleEntity.setUpdated_at(LocalDateTime.now());
            roleRepository.save(roleEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found role");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object deleteRole(String id_role) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            RoleEntity roleEntity = roleRepository.findById(id_role).get();
            roleRepository.delete(roleEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found role");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }
}
