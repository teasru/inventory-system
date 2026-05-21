package com.firstclub.inventory.service;

import com.firstclub.inventory.dto.AnalyticsSummaryDTO;
import com.firstclub.inventory.model.OrderStatus;
import com.firstclub.inventory.repository.OrderRepository;
import com.firstclub.inventory.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AnalyticsService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public AnalyticsSummaryDTO getSummary() {
        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();
        Double totalRevenue = orderRepository.getTotalRevenue();
        long lowStockCount = productRepository.findLowStockProducts().size();
        long pendingOrders = orderRepository.countByStatus(OrderStatus.PENDING);

        Map<String, Long> ordersByStatus = new LinkedHashMap<>();
        for (OrderStatus status : OrderStatus.values()) {
            ordersByStatus.put(status.name(), orderRepository.countByStatus(status));
        }

        List<Object[]> topRaw = orderRepository.findTopSellingProducts();
        List<AnalyticsSummaryDTO.TopProductDTO> topProducts = topRaw.stream()
                .limit(5)
                .map(row -> new AnalyticsSummaryDTO.TopProductDTO(
                        (String) row[0],
                        ((Number) row[1]).longValue()
                ))
                .collect(Collectors.toList());

        return AnalyticsSummaryDTO.builder()
                .totalProducts(totalProducts)
                .totalOrders(totalOrders)
                .totalRevenue(totalRevenue != null ? totalRevenue : 0.0)
                .lowStockCount(lowStockCount)
                .pendingOrders(pendingOrders)
                .ordersByStatus(ordersByStatus)
                .topProducts(topProducts)
                .build();
    }
}
