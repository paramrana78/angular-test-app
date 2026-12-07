import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Category, Product, ProductsResponse } from '../models/product.model';

/**
 * Thin data-access layer over the public DummyJSON API.
 * Components consume these observables and project them into signals.
 */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly base = 'https://dummyjson.com/products';

  getAll(limit = 100): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(this.base, {
      params: { limit, select: 'id,title,description,price,discountPercentage,rating,stock,brand,category,thumbnail,images' },
    });
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.base}/categories`);
  }

  /** DummyJSON echoes the payload back with a generated id (nothing is persisted). */
  create(payload: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(`${this.base}/add`, payload);
  }
}
