import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter, map, take, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private cartSubject = new BehaviorSubject<any>(null);
    public cart$ = this.cartSubject.asObservable();

    constructor(
        private http: HttpClient,
        private authService: AuthService
    ) {
        this.loadCart();
        this.authService.user$.subscribe(user => {
            if (user) {
                this.loadCart();
            } else {
                this.clearCart();
            }
        });
    }

    loadCart() {
        const token = localStorage.getItem('civilworks_token');
        if (!token) {
            this.cartSubject.next({ items: [], subtotal: 0 });
            return;
        }
        this.http.get<any>(`${environment.apiUrl}/cart`).subscribe({
            next: (res) => this.cartSubject.next(res.data),
            error: (err) => {
                console.error('Error loading cart', err);
                this.cartSubject.next({ items: [], subtotal: 0 });
            }
        });
    }

    addToCart(product_id: number, quantity: number = 1, rental_duration: number = 1): Observable<any> {
        return this.http.post<any>(`${environment.apiUrl}/cart`, { product_id, quantity, rental_duration })
            .pipe(tap(res => this.cartSubject.next(res.data)));
    }

    updateQuantity(itemId: number, quantity: number): Observable<any> {
        return this.http.put<any>(`${environment.apiUrl}/cart/${itemId}`, { quantity })
            .pipe(tap(res => this.cartSubject.next(res.data)));
    }

    updateItem(itemId: number, data: { quantity?: number, rental_duration?: number }): Observable<any> {
        return this.http.put<any>(`${environment.apiUrl}/cart/${itemId}`, data)
            .pipe(tap(res => this.cartSubject.next(res.data)));
    }

    removeItem(itemId: number): Observable<any> {
        return this.http.delete<any>(`${environment.apiUrl}/cart/${itemId}`)
            .pipe(tap(res => this.cartSubject.next(res.data)));
    }

    clearCart() {
        this.cartSubject.next({ items: [], subtotal: 0 });
    }

    /** True once the cart has been fetched (after a page refresh it starts out unloaded). */
    isLoaded(): boolean {
        return this.cartSubject.getValue() !== null;
    }

    /** Emits the cart items once, as soon as the cart has loaded. */
    whenLoaded(): Observable<any[]> {
        return this.cart$.pipe(filter(c => c !== null), take(1), map(c => c?.items ?? []));
    }

    // ── Synchronous helpers ──

    getCart(): any[] {
        const cart = this.cartSubject.getValue();
        return cart?.items ?? [];
    }

    getCartCount(): number {
        const cart = this.cartSubject.getValue();
        if (!cart?.items) return 0;
        return cart.items.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
    }

    getCartTotal(): number {
        const cart = this.cartSubject.getValue();
        return cart?.subtotal ?? 0;
    }
}
