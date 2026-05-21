package com.firstclub.inventory.service;

import com.firstclub.inventory.dto.CreateOrderRequest;
import com.firstclub.inventory.dto.OrderDTO;
import com.firstclub.inventory.dto.OrderItemDTO;
import com.firstclub.inventory.model.*;
import com.firstclub.inventory.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductService productService;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public List<OrderDTO> getAllOrders() {
        return orderRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrderDTO getOrder(Long id) {
        return orderRepository.findById(id)
                .map(this::toDTO)
                .orElseThrow(() -> new RuntimeException("Order not found: " + id));
    }

    public OrderDTO createOrder(CreateOrderRequest request) {
        List<OrderItem> items = new ArrayList<>();
        double totalAmount = 0;

        for (CreateOrderRequest.OrderItemRequest itemReq : request.getItems()) {
            Product product = productService.findById(itemReq.getProductId());
            if (product.getStockQuantity() < itemReq.getQuantity()) {
                throw new RuntimeException(
                        "Insufficient stock for \"" + product.getName() + "\". Available: " + product.getStockQuantity()
                );
            }
            OrderItem item = OrderItem.builder()
                    .product(product)
                    .quantity(itemReq.getQuantity())
                    .unitPrice(product.getPrice())
                    .build();
            items.add(item);
            totalAmount += product.getPrice() * itemReq.getQuantity();
        }

        Order order = Order.builder()
                .orderNumber("ORD-" + System.currentTimeMillis())
                .customerName(request.getCustomerName())
                .customerEmail(request.getCustomerEmail())
                .status(OrderStatus.PENDING)
                .totalAmount(Math.round(totalAmount * 100.0) / 100.0)
                .build();

        items.forEach(item -> item.setOrder(order));
        order.setItems(items);

        Order saved = orderRepository.save(order);

        // Deduct stock after successful order save
        for (CreateOrderRequest.OrderItemRequest itemReq : request.getItems()) {
            Product product = productService.findById(itemReq.getProductId());
            productService.deductStock(product, itemReq.getQuantity());
        }

        OrderDTO dto = toDTO(saved);
        notificationService.sendOrderUpdate(dto);
        return dto;
    }

    public OrderDTO updateStatus(Long id, String status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found: " + id));
        order.setStatus(OrderStatus.valueOf(status));
        Order saved = orderRepository.save(order);
        OrderDTO dto = toDTO(saved);
        notificationService.sendOrderUpdate(dto);
        return dto;
    }

    private OrderDTO toDTO(Order order) {
        List<OrderItemDTO> itemDTOs = order.getItems().stream()
                .map(item -> OrderItemDTO.builder()
                        .id(item.getId())
                        .productId(item.getProduct().getId())
                        .productName(item.getProduct().getName())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .subtotal(Math.round(item.getUnitPrice() * item.getQuantity() * 100.0) / 100.0)
                        .build())
                .collect(Collectors.toList());

        return OrderDTO.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .customerName(order.getCustomerName())
                .customerEmail(order.getCustomerEmail())
                .status(order.getStatus().name())
                .items(itemDTOs)
                .totalAmount(order.getTotalAmount())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .build();
    }
}
