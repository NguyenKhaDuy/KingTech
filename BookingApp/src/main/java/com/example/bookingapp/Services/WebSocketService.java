package com.example.bookingapp.Services;

import com.example.bookingapp.Models.DTO.MessageNotifiDTO;
import org.springframework.stereotype.Service;

@Service
public interface WebSocketService {
    void sendAllUser(MessageNotifiDTO messageNotifiDTO);
    void sendPrivateUser(String email, MessageNotifiDTO messageNotifiDTO);
}
