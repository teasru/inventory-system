import { Component, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { AnalyticsService } from '../../services/analytics.service';
import { AnalyticsSummary } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  summary: AnalyticsSummary | null = null;
  loading = true;

  statusChartData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  topProductsChartData: ChartData<'bar'> = { labels: [], datasets: [] };

  statusColors = ['#7c4dff', '#2196f3', '#ff9800', '#4caf50', '#f44336'];

  chartOptions: ChartOptions = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } }
  };

  barOptions: ChartOptions<'bar'> = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
  };

  constructor(private analyticsService: AnalyticsService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.analyticsService.getSummary().subscribe({
      next: (data) => {
        this.summary = data;
        this.buildCharts(data);
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  private buildCharts(data: AnalyticsSummary): void {
    const statusLabels = Object.keys(data.ordersByStatus);
    const statusValues = Object.values(data.ordersByStatus);
    this.statusChartData = {
      labels: statusLabels,
      datasets: [{
        data: statusValues,
        backgroundColor: this.statusColors,
        borderWidth: 0
      }]
    };

    if (data.topProducts?.length) {
      this.topProductsChartData = {
        labels: data.topProducts.map(p => p.productName),
        datasets: [{
          label: 'Units Sold',
          data: data.topProducts.map(p => p.totalSold),
          backgroundColor: '#7c4dff',
          borderRadius: 6
        }]
      };
    }
  }

  formatCurrency(val: number): string {
    return '₹' + (val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });
  }
}
