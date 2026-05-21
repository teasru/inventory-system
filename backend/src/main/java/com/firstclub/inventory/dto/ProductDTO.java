package com.firstclub.inventory.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductDTO {
    private Long id;

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "SKU is required")
    private String sku;

    @NotBlank(message = "Category is required")
    private String category;

    private String description;

    @NotNull @Positive
    private Double price;

    @NotNull @Min(0)
    private Integer stockQuantity;

    @NotNull @Min(0)
    private Integer lowStockThreshold;

    private boolean lowStock;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
