import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';
import { OrderService } from '../../services/order.service';
import { WebSocketService } from '../../services/websocket.service';
import { Order } from '../../models/models';
import { OrderDialogComponent } from './order-dialog.component';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss']
})
export class OrdersComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  filtered: Order[] = [];
  loading = true;
  searchTerm = '';
  selectedStatus = '';
  statuses = ['', 'PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  displayedColumns = ['orderNumber', 'customer', 'items', 'total', 'status', 'date', 'actions'];
  expandedOrder: Order | null = null;
  private wsSub?: Subscription;

  constructor(
    private orderService: OrderService,
    private wsService: WebSocketService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.load();
    this.wsSub = this.wsService.getOrderUpdates().subscribe(updated => {
      const idx = this.orders.findIndex(o => o.id === updated.id);
      if (idx >= 0) this.orders[idx] = updated;
      else this.orders.unshift(updated);
      this.applyFilter();
    });
  }

  ngOnDestroy(): void { this.wsSub?.unsubscribe(); }

  load(): void {
    this.loading = true;
    this.orderService.getAll().subscribe({
      next: (data) => { this.orders = data; this.applyFilter(); this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  applyFilter(): void {
    let result = [...this.orders];
    if (this.selectedStatus) result = result.filter(o => o.status === this.selectedStatus);
    if (this.searchTerm) {
      const q = this.searchTerm.toLowerCase();
      result = result.filter(o =>
        o.customerName.toLowerCase().includes(q) ||
        (o.orderNumber || '').toLowerCase().includes(q)
      );
    }
    this.filtered = result;
  }

  openCreate(): void {
    this.dialog.open(OrderDialogComponent, { width: '560px', maxHeight: '90vh' })
      .afterClosed().subscribe(result => { if (result) this.load(); });
  }

  updateStatus(order: Order, status: string): void {
    this.orderService.updateStatus(order.id!, status).subscribe({
      next: (updated) => {
        const idx = this.orders.findIndex(o => o.id === updated.id);
        if (idx >= 0) this.orders[idx] = updated;
        this.applyFilter();
        this.snackBar.open(`Status updated to ${status}`, 'OK', { duration: 3000 });
      },
      error: (e) => this.snackBar.open('Error: ' + (e.error?.message || 'Update failed'), 'OK', { duration: 4000 })
    });
  }

  toggleExpand(order: Order): void {
    this.expandedOrder = this.expandedOrder?.id === order.id ? null : order;
  }

  getNextStatuses(current: string): string[] {
    const flow: Record<string, string[]> = {
      PENDING: ['PROCESSING', 'CANCELLED'],
      PROCESSING: ['SHIPPED', 'CANCELLED'],
      SHIPPED: ['DELIVERED'],
      DELIVERED: [],
      CANCELLED: []
    };
    return flow[current] || [];
  }

  getStatusClass(status: string): string {
    return status?.toLowerCase().replace('_', '-') || '';
  }
}
