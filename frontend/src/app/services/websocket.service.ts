import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { StockAlert, Order } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private stompClient: Client | null = null;
  private alerts$ = new Subject<StockAlert>();
  private orders$ = new Subject<Order>();

  connect(): void {
    this.stompClient = new Client({
      webSocketFactory: () => new SockJS(`${environment.wsUrl}/ws`),
      reconnectDelay: 5000,
      onConnect: () => {
        this.stompClient?.subscribe('/topic/alerts', (msg) => {
          this.alerts$.next(JSON.parse(msg.body));
        });
        this.stompClient?.subscribe('/topic/orders', (msg) => {
          this.orders$.next(JSON.parse(msg.body));
        });
      },
    });
    this.stompClient.activate();
  }

  disconnect(): void {
    this.stompClient?.deactivate();
  }

  getAlerts(): Observable<StockAlert> {
    return this.alerts$.asObservable();
  }

  getOrderUpdates(): Observable<Order> {
    return this.orders$.asObservable();
  }
}
