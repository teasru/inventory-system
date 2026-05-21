package com.firstclub.inventory.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StockAlertDTO {
    private Long productId;
    private String productName;
    private String sku;
    private Integer currentStock;
    private Integer threshold;
    private String alertType; // "LOW_STOCK" or "OUT_OF_STOCK"
}
