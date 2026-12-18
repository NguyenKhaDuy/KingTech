package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Entity.*;
import com.example.bookingapp.Models.DTO.*;
import com.example.bookingapp.Models.Request.FeedbackRequest;
import com.example.bookingapp.Models.Request.ReplyFeedbackRequest;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Repository.CustomerRepository;
import com.example.bookingapp.Repository.FeedbackRepository;
import com.example.bookingapp.Repository.RepairRequestRepository;
import com.example.bookingapp.Repository.StaffRepository;
import com.example.bookingapp.Services.FeedbackService;
import com.example.bookingapp.Services.MailService;
import com.example.bookingapp.Utils.RandomIdUtils;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class FeedbackServiceImpl implements FeedbackService {
    @Autowired
    RepairRequestRepository repairRequestRepository;
    @Autowired
    CustomerRepository customerRepository;
    @Autowired
    FeedbackRepository feedbackRepository;
    @Autowired
    ModelMapper modelMapper;
    @Autowired
    MailService mailService;
    @Autowired
    StaffRepository staffRepository;

    @Override
    public Object createFeedback(FeedbackRequest feedbackRequest) {
        MessageResponse messageResponse = new MessageResponse();
        ErrorDTO errorDTO = new ErrorDTO();
        RepairRequestEntity repairRequestEntity = null;
        try {
            if (feedbackRequest.getRequest_id() != null) {
                repairRequestEntity = repairRequestRepository.findById(feedbackRequest.getRequest_id()).get();
            }
            try {
                CustomerEntity customerEntity = customerRepository.findById(feedbackRequest.getCustomer_id()).get();
                FeedbackEntity feedbackEntity = new FeedbackEntity();
                feedbackEntity.setId_feedback(RandomIdUtils.generateRandomId());
                feedbackEntity.setContent(feedbackRequest.getContent());
                feedbackEntity.setRepairRequestEntity(repairRequestEntity);
                feedbackEntity.setCustomerEntity(customerEntity);
                feedbackEntity.setCreated_at(LocalDateTime.now());
                feedbackEntity.setUpdated_at(LocalDateTime.now());
                feedbackRepository.save(feedbackEntity);
                messageResponse.setMessage("Success");
                messageResponse.setHttpStatus(HttpStatus.OK);
                return messageResponse;
            } catch (NoSuchElementException ex) {
                errorDTO.setMessage("Can not found customer");
                errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
                return errorDTO;
            }
        } catch (NoSuchElementException ex) {
            errorDTO.setMessage("Can not found request");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Page<FeedbackDTO> getAll(Integer pageNo) {
        Pageable pageable = PageRequest.of(pageNo - 1, 10);
        Page<FeedbackEntity> feedbackEntities = feedbackRepository.findAll(pageable);
        List<FeedbackDTO> feedbackDTOS = feedbackEntities.stream().map(feedbackEntity -> {
            FeedbackDTO feedbackDTO = new FeedbackDTO();
            feedbackDTO.setId_feedback(feedbackEntity.getId_feedback());
            feedbackDTO.setContent(feedbackEntity.getContent());
            if (feedbackEntity.getRepairRequestEntity() != null) {
                feedbackDTO.setId_request(feedbackEntity.getRepairRequestEntity().getId_request());
                feedbackDTO.setDescription(feedbackEntity.getRepairRequestEntity().getDescription());
                if (feedbackEntity.getRepairRequestEntity().getTechnicianEntity() != null) {
                    feedbackDTO.setId_technician(feedbackEntity.getRepairRequestEntity().getTechnicianEntity().getId_user());
                    feedbackDTO.setName_techinician(feedbackEntity.getRepairRequestEntity().getTechnicianEntity().getFull_name());
                }
                feedbackDTO.setName_service(feedbackEntity.getRepairRequestEntity().getServiceEntity().getNameService());
            }
            if (feedbackEntity.getStaffEntity() != null) {
                feedbackDTO.setIdStaff(feedbackEntity.getStaffEntity().getId_user());
                feedbackDTO.setFullNameStaff(feedbackEntity.getStaffEntity().getFull_name());
            }
            feedbackDTO.setName_customer(feedbackEntity.getCustomerEntity().getFull_name());
            feedbackDTO.setPhone_number_customer(feedbackEntity.getCustomerEntity().getPhone_number());
            feedbackDTO.setEmail_customer(feedbackEntity.getCustomerEntity().getEmail());
            feedbackDTO.setCreated_at(feedbackEntity.getCreated_at());
            feedbackDTO.setUpdated_at(feedbackEntity.getUpdated_at());
            return feedbackDTO;
        }).toList();

        return new PageImpl<>(feedbackDTOS, feedbackEntities.getPageable(), feedbackEntities.getTotalElements());
    }

    @Override
    public Object detailFeedback(String id) {
        ErrorDTO errorDTO = new ErrorDTO();
        try {
            DetailFeedbackDTO feedbackDTO = new DetailFeedbackDTO();
            FeedbackEntity feedbackEntity = feedbackRepository.findById(id).get();
            RepairRequestEntity repairRequestEntity = feedbackEntity.getRepairRequestEntity();
            modelMapper.map(feedbackEntity, feedbackDTO);
            if (repairRequestEntity != null) {
                modelMapper.map(repairRequestEntity.getFeedbackEntities(), feedbackDTO);
                feedbackDTO.setName_service(repairRequestEntity.getServiceEntity().getNameService());
                if (repairRequestEntity.getTechnicianEntity() != null) {
                    feedbackDTO.setId_technician(repairRequestEntity.getTechnicianEntity().getId_user());
                    feedbackDTO.setName_techinician(repairRequestEntity.getTechnicianEntity().getFull_name());
                }
            }
            if (feedbackEntity.getStaffEntity() != null) {
                feedbackDTO.setIdStaff(feedbackEntity.getStaffEntity().getId_user());
                feedbackDTO.setFullNameStaff(feedbackEntity.getStaffEntity().getFull_name());
            }
            feedbackDTO.setDescription(repairRequestEntity.getDescription());
            feedbackDTO.setPhone_number_customer(feedbackEntity.getCustomerEntity().getPhone_number());
            feedbackDTO.setName_customer(feedbackEntity.getCustomerEntity().getFull_name());
            feedbackDTO.setEmail_customer(feedbackEntity.getCustomerEntity().getEmail());
            return feedbackDTO;
        } catch (NoSuchElementException ex) {
            errorDTO.setMessage("Can not found feedback");
            errorDTO.setHttpStatus(HttpStatus.NOT_FOUND);
            return errorDTO;
        }
    }

    @Override
    public Object replyFeedback(ReplyFeedbackRequest request) {
        FeedbackEntity feedback = feedbackRepository.findById(request.getId_feedback()).orElseThrow();
        CustomerEntity customer = feedback.getCustomerEntity();
        StaffEntity staff = staffRepository.findById(request.getStaffId()).orElseThrow();
        if (feedback.getStaffEntity() != null) {
            ErrorDTO error = new ErrorDTO();
            error.setHttpStatus(HttpStatus.CONFLICT);
            return error;
        }
        String subject = "[KingTech] Phản hồi ý kiến đóng góp của Quý khách";
        String plain = """
                Kính gửi Quý khách %s,
                
                NỘI DUNG PHẢN HỒI CỦA QUÝ KHÁCH
                %s
                
                PHẢN HỒI TỪ KINGTECH
                %s
                
                Trân trọng,
                Bộ phận Chăm sóc khách hàng KingTech
                """.formatted(customer.getFull_name(), feedback.getContent(), request.getBody());
        String html = """
                <!DOCTYPE html>
                <html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
                <body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,sans-serif;color:#334155;">
                <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="background:#f1f5f9;"><tr><td align="center" style="padding:16px 8px;">
                <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e2e8f0;">
                <tr><td align="center" bgcolor="#ea580c" style="padding:24px 12px;color:#ffffff;">
                <strong style="font-size:28px;">KINGTECH</strong><br><span style="font-size:12px;">DỊCH VỤ SỬA CHỮA TẠI NHÀ</span></td></tr>
                <tr><td style="padding:24px 16px;font-size:15px;line-height:1.6;word-break:break-word;">
                <h2 style="margin:0 0 18px;color:#c2410c;font-size:22px;">Phản hồi ý kiến khách hàng</h2>
                <p><strong>Kính gửi Quý khách %s,</strong></p>
                <p>KingTech xin cảm ơn Quý khách đã tin tưởng sử dụng dịch vụ. Chúng tôi xin phản hồi ý kiến của Quý khách như sau:</p>
                <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="table-layout:fixed;"><tr><td bgcolor="#f1f5f9" style="padding:16px;border-left:4px solid #64748b;word-break:break-word;">
                <strong style="font-size:13px;color:#475569;">NỘI DUNG PHẢN HỒI CỦA QUÝ KHÁCH</strong><hr style="border:0;border-top:1px solid #cbd5e1;"><span style="color:#475569;">%s</span></td></tr></table>
                <table role="presentation" width="100%%" cellspacing="0" cellpadding="0"><tr><td height="16"></td></tr></table>
                <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="table-layout:fixed;"><tr><td bgcolor="#fff7ed" style="padding:16px;border-left:4px solid #ea580c;word-break:break-word;">
                <strong style="font-size:15px;color:#c2410c;">PHẢN HỒI TỪ KINGTECH</strong><hr style="border:0;border-top:1px solid #fed7aa;"><span style="color:#431407;">%s</span></td></tr></table>
                <p>Cảm ơn Quý khách đã đóng góp ý kiến để KingTech không ngừng nâng cao chất lượng dịch vụ.</p>
                <p>Trân trọng,<br><strong>Bộ phận Chăm sóc khách hàng</strong><br><strong style="color:#ea580c;">KINGTECH</strong></p>
                </td></tr><tr><td align="center" bgcolor="#f8fafc" style="padding:16px;font-size:12px;color:#64748b;">KingTech – Tận tâm trong từng dịch vụ</td></tr>
                </table></td></tr></table></body></html>
                """.formatted(escapeHtml(customer.getFull_name()), escapeHtml(feedback.getContent()), escapeHtml(request.getBody()));
        mailService.sendHtmlEmail(customer.getEmail(), subject, plain, html);
        feedback.setStaffEntity(staff);
        feedbackRepository.save(feedback);
        MessageResponse response = new MessageResponse();
        response.setMessage("Reply success");
        response.setHttpStatus(HttpStatus.OK);
        return response;
    }

    private String escapeHtml(String content) {
        if (content == null) return "";
        return content.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;")
                .replace("\r\n", "\n").replace("\r", "\n").replace("\n", "<br>");
    }


}
