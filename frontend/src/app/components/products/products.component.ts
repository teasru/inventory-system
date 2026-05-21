import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/models';
import { ProductDialogComponent } from './product-dialog.component';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  filtered: Product[] = [];
  loading = true;
  searchTerm = '';
  displayedColumns = ['name', 'sku', 'category', 'price', 'stock', 'status', 'actions'];

  constructor(
    private productService: ProductService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data;
        this.applyFilter();
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  applyFilter(): void {
    const q = this.searchTerm.toLowerCase();
    this.filtered = q
      ? this.products.filter(p =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q))
      : [...this.products];
  }

  openAdd(): void {
    this.dialog.open(ProductDialogComponent, { width: '480px', data: null })
      .afterClosed().subscribe(result => { if (result) this.load(); });
  }

  openEdit(product: Product): void {
    this.dialog.open(ProductDialogComponent, { width: '480px', data: { ...product } })
      .afterClosed().subscribe(result => { if (result) this.load(); });
  }

  delete(product: Product): void {
    if (!confirm(`Delete "${product.name}"?`)) return;
    this.productService.delete(product.id!).subscribe({
      next: () => {
        this.snackBar.open('Product deleted', 'OK', { duration: 3000 });
        this.load();
      },
      error: (e) => this.snackBar.open('Error: ' + (e.error?.message || 'Cannot delete'), 'OK', { duration: 4000 })
    });
  }

  getStockClass(p: Product): string {
    if (p.stockQuantity === 0) return 'out-of-stock';
    if (p.lowStock) return 'low-stock';
    return 'in-stock';
  }

  getStockLabel(p: Product): string {
    if (p.stockQuantity === 0) return 'Out of Stock';
    if (p.lowStock) return 'Low Stock';
    return 'In Stock';
  }
}
