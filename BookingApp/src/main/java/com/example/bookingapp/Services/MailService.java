package com.example.bookingapp.Services;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public interface MailService {
    void sendEmail(String toEmail, String subject, String content);
    void sendHtmlEmail(
            String to,
            String subject,
            String plainText,
            String htmlContent
    );
}
