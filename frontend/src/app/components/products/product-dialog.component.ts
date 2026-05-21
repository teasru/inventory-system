import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/models';

@Component({
  selector: 'app-product-dialog',
  templateUrl: './product-dialog.component.html',
  styleUrls: ['./product-dialog.component.scss']
})
export class ProductDialogComponent implements OnInit {
  form!: FormGroup;
  saving = false;
  isEdit: boolean;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<ProductDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Product | null
  ) {
    this.isEdit = !!data;
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      name:              [this.data?.name || '',  [Validators.required]],
      sku:               [this.data?.sku || '',   [Validators.required]],
      category:          [this.data?.category || '', [Validators.required]],
      description:       [this.data?.description || ''],
      price:             [this.data?.price || null, [Validators.required, Validators.min(0.01)]],
      stockQuantity:     [this.data?.stockQuantity ?? 0, [Validators.required, Validators.min(0)]],
      lowStockThreshold: [this.data?.lowStockThreshold ?? 10, [Validators.required, Validators.min(0)]],
    });
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const payload: Product = this.form.value;
    const request = this.isEdit
      ? this.productService.update(this.data!.id!, payload)
      : this.productService.create(payload);

    request.subscribe({
      next: () => {
        this.snackBar.open(this.isEdit ? 'Product updated!' : 'Product created!', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (e) => {
        this.snackBar.open('Error: ' + (e.error?.message || 'Something went wrong'), 'OK', { duration: 4000 });
        this.saving = false;
      }
    });
  }
}
