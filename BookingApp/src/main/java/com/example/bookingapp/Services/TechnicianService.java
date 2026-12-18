package com.example.bookingapp.Services;

import com.example.bookingapp.Models.DTO.*;
import com.example.bookingapp.Models.Request.*;
import com.example.bookingapp.Models.Response.GeocodingResponse;
import com.example.bookingapp.Models.Response.MessageResponse;
import org.springframework.data.domain.Page;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public interface TechnicianService {
    Page<TechnicicanDTO> getAll(Integer pageNo);
    Page<TechnicicanDTO> searchTechnicianByLocation(Integer pageNo, SearchByLocationRequest searchByLocationRequest);
    Object getById(String id_technician);
    Page<TechnicicanDTO> searchTechnicianByName(Integer pageNo, String name_technician);
    Page<TechnicicanDTO> searchTechnicianByService(Integer pageNo, String id_service);
    List<TechnicicanDTO> searchTechnicianByService(String id_service);
    Object updateProfile(TechnicianProfileRequest technicianProfileRequest);
    Object updateAvatar(AvatarRequest avatarRequest);
    Object addSkill(SkillTechnicianRequest skillTechnicianRequest);
    List<SkillDTO> getSkill(String id_user);
    Object deleteSkillOfTechnician(SkillTechnicianRequest skillTechnicianRequest);
    Object addLocation(LocationTechnicianRequest locationTechnicianRequest);
    List<LocationDTO> getLocation(String id_user);
    Object deleteLocationOfTechnician(LocationTechnicianRequest locationTechnicianRequest);
//    Object getWalletOfTechnician(WalletRequest walletRequest);
    Object deleteTechnician(String id_technician);
    String filterTechnician(LocalTime time, LocalDate date, String service_id, String id_tech, GeocodingResponse geocodingResponse);
    boolean isTechnicianFree(String id_tech);
    void updateTechnicianBalance(String id_invoice);
    void sendNotificationAboutDebt();
    List<TechnicicanDTO> getOutstandingTechnicians();
    List<ServiceDTO> getServices(String id_user);
    Object addService(ServiceTechnicianRequest serviceTechnicianRequest);
    Object deleteServiceOfTechnician(ServiceTechnicianRequest serviceTechnicianRequest);
    Object updateDebtForTechnician(String id_technician, Double amount, String idPayment);
    Object StatisticRequestCurrentMonth(String idTechnician);
    Object StatisticRevenueCurrentMonth(String idTechnician);
    Object StatisticRequest(StatisticTechnicianRequest statisticTechnicianRequest);
    Object StatisticRevenue(StatisticTechnicianRequest statisticTechnicianRequest);
    MessageResponse updateLevel();
    void updateLocationTechnician(TechnicianLocationRequest request, UserDetails userDetails);
    Object paymentDebt(PaymentDebtByKingTechPayRequest paymentDebtByKingTechPayRequest);
    Page<DebtTechnicianDTO> getDebtTechnicians(Integer pageNo);
    Object sendNotificationTechnicianDebt(String id_technician);
}
