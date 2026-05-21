package com.firstclub.inventory.repository;

import com.firstclub.inventory.model.Order;
import com.firstclub.inventory.model.OrderStatus;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findAll(Sort sort);

    Long countByStatus(OrderStatus status);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.status = 'DELIVERED'")
    Double getTotalRevenue();

    @Query("SELECT oi.product.name, SUM(oi.quantity) as totalSold " +
           "FROM OrderItem oi GROUP BY oi.product.name ORDER BY totalSold DESC")
    List<Object[]> findTopSellingProducts();

    @Query("SELECT o FROM Order o ORDER BY o.createdAt DESC")
    List<Order> findRecentOrders();
}
