import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/models';

@Component({
  selector: 'app-order-dialog',
  templateUrl: './order-dialog.component.html',
  styleUrls: ['./order-dialog.component.scss']
})
export class OrderDialogComponent implements OnInit {
  form!: FormGroup;
  products: Product[] = [];
  saving = false;

  constructor(
    private fb: FormBuilder,
    private orderService: OrderService,
    private productService: ProductService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<OrderDialogComponent>
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      customerName:  ['', Validators.required],
      customerEmail: [''],
      items: this.fb.array([this.newItemGroup()])
    });
    this.productService.getAll().subscribe(data => {
      this.products = data.filter(p => p.stockQuantity > 0);
    });
  }

  get items(): FormArray { return this.form.get('items') as FormArray; }

  newItemGroup(): FormGroup {
    return this.fb.group({
      productId: [null, Validators.required],
      quantity:  [1,    [Validators.required, Validators.min(1)]]
    });
  }

  addItem(): void { this.items.push(this.newItemGroup()); }

  removeItem(i: number): void { if (this.items.length > 1) this.items.removeAt(i); }

  getProduct(id: number): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  getMaxQty(i: number): number {
    const id = this.items.at(i).get('productId')?.value;
    return this.getProduct(id)?.stockQuantity || 999;
  }

  calcTotal(): number {
    return this.items.controls.reduce((sum, ctrl) => {
      const p = this.getProduct(ctrl.get('productId')?.value);
      return sum + ((p?.price || 0) * (ctrl.get('quantity')?.value || 0));
    }, 0);
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const { customerName, customerEmail, items } = this.form.value;
    this.orderService.create({ customerName, customerEmail, items }).subscribe({
      next: () => {
        this.snackBar.open('Order created!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (e) => {
        this.snackBar.open('Error: ' + (e.error?.message || 'Order failed'), 'OK', { duration: 5000 });
        this.saving = false;
      }
    });
  }
}
