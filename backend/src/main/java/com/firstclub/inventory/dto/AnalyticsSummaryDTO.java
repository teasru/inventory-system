package com.firstclub.inventory.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalyticsSummaryDTO {
    private Long totalProducts;
    private Long totalOrders;
    private Double totalRevenue;
    private Long lowStockCount;
    private Long pendingOrders;
    private Map<String, Long> ordersByStatus;
    private List<TopProductDTO> topProducts;

    @Data
    @AllArgsConstructor
    public static class TopProductDTO {
        private String productName;
        private Long totalSold;
    }
}
