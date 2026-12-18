package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.LocationEntity;
import com.example.bookingapp.Entity.StaffEntity;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.DTO.LocationDTO;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Models.Request.LocationRequest;
import com.example.bookingapp.Repository.LocationRepository;
import com.example.bookingapp.Repository.StaffRepository;
import com.example.bookingapp.Services.LocationService;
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
public class LocationServiceImpl implements LocationService {
    @Autowired
    LocationRepository locationRepository;
    @Autowired
    ModelMapper modelMapper;
    @Autowired
    private StaffRepository staffRepository;

    @Override
    public Page<LocationDTO> getAll(Integer pageNo) {
        Pageable pageable = PageRequest.of(pageNo - 1,10);
        Page<LocationEntity> locationEntities = locationRepository.findAll(pageable);
        List<LocationDTO> locationDTOS = locationEntities.stream().map(locationEntity -> {
            LocationDTO locationDTO = new LocationDTO();
            modelMapper.map(locationEntity, locationDTO);
            locationDTO.setIdStaff(locationEntity.getStaffEntity().getId_user());
            locationDTO.setStaffName(locationEntity.getStaffEntity().getFull_name());
            return locationDTO;
        }).toList();
        return new PageImpl<>(locationDTOS, locationEntities.getPageable(), locationEntities.getTotalElements());
    }

    @Override
    public List<LocationDTO> getAll() {
        List<LocationEntity> locationEntities = locationRepository.findAll();
        List<LocationDTO> locationDTOS = locationEntities.stream().map(locationEntity -> {
            LocationDTO locationDTO = new LocationDTO();
            modelMapper.map(locationEntity, locationDTO);
            locationDTO.setIdStaff(locationEntity.getStaffEntity().getId_user());
            locationDTO.setStaffName(locationEntity.getStaffEntity().getFull_name());
            return locationDTO;
        }).toList();
        return locationDTOS;
    }

    @Override
    public Object detailLocation(String id_location) {
        ErrorDTO errorDTO = new ErrorDTO();
        try{
            LocationEntity locationEntity = locationRepository.findById(id_location).get();
            LocationDTO locationDTO = new LocationDTO();
            modelMapper.map(locationEntity, locationDTO);
            locationDTO.setIdStaff(locationEntity.getStaffEntity().getId_user());
            locationDTO.setStaffName(locationEntity.getStaffEntity().getFull_name());
            return locationDTO;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found location");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object createLocation(LocationRequest locationRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        StaffEntity staffEntity = staffRepository.findById(locationRequest.getId_user()).get();
        try {
            LocationEntity locationEntity = new LocationEntity();
            modelMapper.map(locationRequest, locationEntity);
            locationEntity.setId_location(RandomIdUtils.generateRandomId());
            locationEntity.setUpdated_at(LocalDateTime.now());
            locationEntity.setCreated_at(LocalDateTime.now());
            locationEntity.setStaffEntity(staffEntity);
            locationRepository.save(locationEntity);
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
    public Object updateLocation(LocationRequest locationRequest) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        StaffEntity staffEntity = staffRepository.findById(locationRequest.getId_user()).get();
        try {
            LocationEntity locationEntity = locationRepository.findById(locationRequest.getId_location()).get();
            modelMapper.map(locationRequest, locationEntity);
            locationEntity.setUpdated_at(LocalDateTime.now());
            locationEntity.setStaffEntity(staffEntity);
            locationRepository.save(locationEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found location");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object deleteLocation(String id_location) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            LocationEntity locationEntity = locationRepository.findById(id_location).get();
            locationRepository.delete(locationEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found location");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }
}
