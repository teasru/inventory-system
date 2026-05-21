import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { WebSocketService } from './services/websocket.service';
import { StockAlert } from './models/models';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  alerts: StockAlert[] = [];
  alertCount = 0;

  constructor(
    private wsService: WebSocketService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.wsService.connect();
    this.wsService.getAlerts().subscribe(alert => {
      this.alerts.unshift(alert);
      this.alertCount++;
      const isOut = alert.alertType === 'OUT_OF_STOCK';
      this.snackBar.open(
        isOut ? `🚨 OUT OF STOCK: ${alert.productName}` : `⚠️ Low Stock: ${alert.productName} (${alert.currentStock} left)`,
        'Dismiss',
        { duration: 6000, panelClass: isOut ? ['snack-error'] : ['snack-warn'] }
      );
    });
  }

  ngOnDestroy(): void {
    this.wsService.disconnect();
  }

  clearAlerts(): void {
    this.alerts = [];
    this.alertCount = 0;
  }
}
