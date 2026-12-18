package com.example.bookingapp.Services.Impl;

import com.example.bookingapp.Services.MailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class MailServiceImpl implements MailService {
    @Autowired
    JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Override
    public void sendEmail(String toEmail, String subject, String content) {
        try {
            SimpleMailMessage simpleMailMessage = new SimpleMailMessage();
            simpleMailMessage.setFrom(fromEmail);
            simpleMailMessage.setTo(toEmail);
            simpleMailMessage.setSubject(subject);
            simpleMailMessage.setText(content);
            javaMailSender.send(simpleMailMessage);
        }catch (Exception ex){
            System.out.println("Can not send otp code");
            ex.printStackTrace();
        }
    }

    @Override
    public void sendHtmlEmail(
            String to,
            String subject,
            String plainText,
            String htmlContent
    ) {
        try {
            MimeMessage message = javaMailSender.createMimeMessage();

            MimeMessageHelper helper =
                    new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(to);
            helper.setSubject(subject);

            // Gửi đồng thời văn bản thuần và HTML
            helper.setText(plainText, htmlContent);

            javaMailSender.send(message);

        } catch (MessagingException e) {
            throw new IllegalStateException(
                    "Gửi email phản hồi thất bại", e
            );
        }
    }
}
