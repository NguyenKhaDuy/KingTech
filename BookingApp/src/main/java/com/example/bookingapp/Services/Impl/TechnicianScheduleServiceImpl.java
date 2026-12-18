package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.LevelEntity;
import com.example.bookingapp.Entity.StatusEntity;
import com.example.bookingapp.Entity.TechnicianEntity;
import com.example.bookingapp.Entity.TechnicianScheduleEntity;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Models.DTO.TechnicianScheduleDTO;
import com.example.bookingapp.Models.Request.TechnicianScheduleRequest;
import com.example.bookingapp.Repository.StatusRepository;
import com.example.bookingapp.Repository.TechnicianRepository;
import com.example.bookingapp.Repository.TechnicianScheduleRepository;
import com.example.bookingapp.Services.TechnicianScheduleService;
import com.example.bookingapp.Utils.RandomIdUtils;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class TechnicianScheduleServiceImpl implements TechnicianScheduleService {
    @Autowired
    StatusRepository statusRepository;
    @Autowired
    TechnicianScheduleRepository technicianScheduleRepository;
    @Autowired
    TechnicianRepository technicianRepository;
    @Autowired
    ModelMapper modelMapper;
    @Override
    // Mỗi 5 phút chạy một lần (cron = "0 */5 * * * *")
    @Scheduled(cron = "0 */1 * * * *")
    public void updateExpiredSchedules() {
        ZoneId zone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDate today = LocalDate.now(zone);
        LocalTime nowTime = LocalTime.now(zone);
        LocalDateTime now = LocalDateTime.now(zone);
        List<TechnicianScheduleEntity> activeOfflineSchedules =
                technicianScheduleRepository.findActiveOfflineSchedules(today, nowTime);
        if (!activeOfflineSchedules.isEmpty()) {
            StatusEntity onlineStatus =
                    statusRepository.findByNameStatus("ONLINE");
            for (TechnicianScheduleEntity schedule : activeOfflineSchedules) {
                if (!"ONLINE".equals(schedule.getStatusEntity().getNameStatus())) {
                    schedule.setStatusEntity(onlineStatus);
                    schedule.setUpdated_at(now);
                }
            }
            technicianScheduleRepository.saveAll(activeOfflineSchedules);
        }
        List<TechnicianScheduleEntity> expiredSchedules =
                technicianScheduleRepository.findExpiredSchedules(today, nowTime);
        if (!expiredSchedules.isEmpty()) {
            StatusEntity offlineStatus =
                    statusRepository.findByNameStatus("OFFLINE");
            for (TechnicianScheduleEntity schedule : expiredSchedules) {
                if (!"OFFLINE".equals(schedule.getStatusEntity().getNameStatus())) {
                    schedule.setStatusEntity(offlineStatus);
                    schedule.setUpdated_at(now);
                }
            }
            technicianScheduleRepository.saveAll(expiredSchedules);
        }
    }

    @Override
    public Page<TechnicianScheduleDTO> getAllByTechnician(String id_technician, Integer pageNo) {
        Pageable pageable = PageRequest.of(pageNo - 1, 10);
        try {
            TechnicianEntity technicianEntity = technicianRepository.findById(id_technician).get();
            Page<TechnicianScheduleEntity> technicianScheduleEntities = technicianScheduleRepository.findByTechnicianEntityOrderByDateDesc(technicianEntity, pageable);
            List<TechnicianScheduleDTO> technicianScheduleDTOS = technicianScheduleEntities.stream().map(technicianScheduleEntity -> {
                TechnicianScheduleDTO technicianScheduleDTO = new TechnicianScheduleDTO();
                modelMapper.map(technicianScheduleEntity, technicianScheduleDTO);
                technicianScheduleDTO.setId_technician(technicianScheduleEntity.getTechnicianEntity().getId_user());
                technicianScheduleDTO.setStatus_code(technicianScheduleEntity.getStatusEntity().getNameStatus());
                return technicianScheduleDTO;
            }).toList();
            return new PageImpl<>(technicianScheduleDTOS, technicianScheduleEntities.getPageable(), technicianScheduleEntities.getTotalElements());
        }catch (NoSuchElementException ex){
            return null;
        }
    }

    @Override
    public Object addSchedule(TechnicianScheduleRequest technicianScheduleRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        try{
            TechnicianEntity technicianEntity = technicianRepository.findById(technicianScheduleRequest.getUser_id()).get();
            TechnicianScheduleEntity technicianScheduleEntity = new TechnicianScheduleEntity();
            modelMapper.map(technicianScheduleRequest, technicianScheduleEntity);
            technicianScheduleEntity.setIdSchedule(RandomIdUtils.generateRandomId());
            technicianScheduleEntity.setTechnicianEntity(technicianEntity);
            technicianScheduleEntity.setCreated_at(LocalDateTime.now());
            technicianScheduleEntity.setUpdated_at(LocalDateTime.now());

            StatusEntity statusEntity = null;
            if(technicianScheduleRequest.getDate().equals(LocalDate.now()) && technicianScheduleRequest.getTime_start().isAfter(LocalTime.now()) && technicianScheduleRequest.getTime_end().isBefore(LocalTime.now())){
                //Tìm trạng thái online
                statusEntity = statusRepository.findByNameStatus("ONLINE");
            }else{
                statusEntity = statusRepository.findByNameStatus("OFFLINE");
            }

            technicianScheduleEntity.setStatusEntity(statusEntity);
            technicianScheduleRepository.save(technicianScheduleEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found technician");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object updateSchedule(TechnicianScheduleRequest technicianScheduleRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        try{
            //tìm kiếm lịch làm thông qua id
            TechnicianScheduleEntity technicianScheduleEntity = technicianScheduleRepository.findById(technicianScheduleRequest.getId_schedule()).get();
           //tiến hành cập nhật lại thông tin
            modelMapper.map(technicianScheduleRequest, technicianScheduleEntity);
            technicianScheduleEntity.setUpdated_at(LocalDateTime.now());
            technicianScheduleRepository.save(technicianScheduleEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found schedule");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object detailSchedule(String id_schedule) {
        ErrorDTO errorDTO = new ErrorDTO();
        try {
            TechnicianScheduleDTO technicianScheduleDTO = new TechnicianScheduleDTO();
            TechnicianScheduleEntity technicianScheduleEntity = technicianScheduleRepository.findById(id_schedule).get();
            modelMapper.map(technicianScheduleEntity, technicianScheduleDTO);
            technicianScheduleDTO.setId_technician(technicianScheduleEntity.getTechnicianEntity().getId_user());
            technicianScheduleDTO.setStatus_code(technicianScheduleEntity.getStatusEntity().getNameStatus());
            return technicianScheduleDTO;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found schedule");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object deleteSchedule(String id_schedule) {
        ErrorDTO errorDTO = new ErrorDTO();
        MessageResponse messageResponse = new MessageResponse();
        try {
            TechnicianScheduleEntity technicianScheduleEntity = technicianScheduleRepository.findById(id_schedule).get();
            technicianScheduleRepository.delete(technicianScheduleEntity);
            messageResponse.setMessage("Success");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return messageResponse;
        }catch (NoSuchElementException ex){
            errorDTO.setMessage("Can not found schedule");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }
}
