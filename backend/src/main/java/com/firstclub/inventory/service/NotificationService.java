package com.firstclub.inventory.service;

import com.firstclub.inventory.dto.OrderDTO;
import com.firstclub.inventory.dto.StockAlertDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendStockAlert(StockAlertDTO alert) {
        messagingTemplate.convertAndSend("/topic/alerts", alert);
    }

    public void sendOrderUpdate(OrderDTO order) {
        messagingTemplate.convertAndSend("/topic/orders", order);
    }
}
