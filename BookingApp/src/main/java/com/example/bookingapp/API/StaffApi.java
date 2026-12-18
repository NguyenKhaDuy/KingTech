package com.example.bookingapp.API;

import com.example.bookingapp.Models.DTO.DataDTO;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.DTO.StaffDTO;
import com.example.bookingapp.Models.Request.AvatarRequest;
import com.example.bookingapp.Models.Request.RegisterStaffRequest;
import com.example.bookingapp.Models.Request.RegisterTechnicianRequest;
import com.example.bookingapp.Models.Request.UpdateProfileStaff;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Services.MailService;
import com.example.bookingapp.Services.StaffService;
import com.example.bookingapp.Utils.RandomIdUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Random;

@RestController
public class StaffApi {
    @Autowired
    StaffService staffService;
    @Autowired
    MailService mailService;

    @GetMapping(value = "/api/admin/staffs")
    public ResponseEntity<Object> getAllStaffs(@RequestParam(name = "pageNo", defaultValue = "1") Integer pageNo) {
        DataDTO dataDTO = new DataDTO();
        Page<StaffDTO> staffDTOS = staffService.getAllStaff(pageNo);
        dataDTO.setData(staffDTOS.getContent());
        dataDTO.setMessage("Success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setTotal_page(staffDTOS.getTotalPages());
        dataDTO.setCurrent_page(pageNo);
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @GetMapping(value = "/api/admin/staff/id={id}")
    public ResponseEntity<Object> getStaffById(@PathVariable("id") String id) {
        Object result = staffService.getStaffById(id);
        DataDTO dataDTO = new DataDTO();
        if (result instanceof ErrorDTO){
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        dataDTO.setData(result);
        dataDTO.setMessage("Success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }


    @GetMapping(value = "/api/staff/profile/id={id}")
    public ResponseEntity<Object> getStaffProfileById(@PathVariable("id") String id) {
        Object result = staffService.getStaffById(id);
        DataDTO dataDTO = new DataDTO();
        if (result instanceof ErrorDTO){
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        dataDTO.setData(result);
        dataDTO.setMessage("Success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @PostMapping(value = "/api/admin/register/staff/")
    public ResponseEntity<Object> RegisterForStaff(@RequestBody RegisterStaffRequest registerStaffRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        try {
            //random password
            String password  = RandomIdUtils.generateRandomPassword(5);
            registerStaffRequest.setPassword(password);
            Object result = staffService.addStaff(registerStaffRequest);

            if(result instanceof ErrorDTO){
                errorDTO = (ErrorDTO) result;
                errorDTO.setMessage("Can not create acccount for technician");
                errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
                return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
            }

            String emailContent = String.format(
                    "Xin chào %s,\n\n" +
                            "Mật khẩu tài khoản của bạn là: %s\n" +
                            "Vui lòng thay đổi mật khẩu khi đăng nhập thành công để đảm bảo tính bảo mật\n\n" +
                            "Trân trọng!\n" +
                            "From KingTech with love",
                    registerStaffRequest.getFull_name(), password
            );
            mailService.sendEmail(registerStaffRequest.getEmail(), "Mật khẩu tài khoản - KingTech", emailContent);

            messageResponse.setMessage("Password has been sent to email");
            messageResponse.setHttpStatus(HttpStatus.OK);
            return new ResponseEntity<>(messageResponse, HttpStatus.OK);
        } catch (Exception ex) {
            errorDTO.setMessage("Server error");
            errorDTO.setHttpStatus(HttpStatus.BAD_REQUEST);
            return new ResponseEntity<>(errorDTO, HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping(value = "/api/staff/profile")
    public ResponseEntity<Object> updateStaffProfile(@RequestBody UpdateProfileStaff updateProfileStaff) {
        Object result = staffService.updateProfile(updateProfileStaff);
        if (result instanceof ErrorDTO){
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @DeleteMapping(value = "/api/admin/staff/id={id}")
    public ResponseEntity<Object> deleteStaff(@PathVariable("id") String id) {
        Object result = staffService.deleteStaff(id);
        if (result instanceof ErrorDTO){
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PutMapping(value = "/api/admin/staff")
    public ResponseEntity<Object> updateStaff (@RequestBody RegisterStaffRequest registerStaffRequest) {
        Object result = staffService.UpdateStaff(registerStaffRequest);
        if (result instanceof ErrorDTO){
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PutMapping(value = "/api/staff/profile/avatar/")
    public ResponseEntity<Object> updateAvatar(@ModelAttribute AvatarRequest avatarRequest){
        Object result = staffService.updateAvatar(avatarRequest);
        if(result instanceof ErrorDTO){
            return new ResponseEntity<>((ErrorDTO) result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }
}
