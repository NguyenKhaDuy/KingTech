package com.example.bookingapp.Services;

import com.example.bookingapp.Models.DTO.StaffDTO;
import com.example.bookingapp.Models.Request.AvatarRequest;
import com.example.bookingapp.Models.Request.RegisterStaffRequest;
import com.example.bookingapp.Models.Request.UpdateProfileStaff;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;

@Service
public interface StaffService {
    Page<StaffDTO> getAllStaff(Integer pageNo);
    Object getStaffById(String idStaff);
    Object addStaff(RegisterStaffRequest registerStaffRequest);
    Object updateProfile(UpdateProfileStaff updateProfileStaff);
    Object deleteStaff(String idStaff);
    Object UpdateStaff(RegisterStaffRequest registerStaffRequest);
    Object updateAvatar(AvatarRequest avatarRequest);
}
