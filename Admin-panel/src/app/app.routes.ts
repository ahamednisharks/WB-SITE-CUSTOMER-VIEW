import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'items',
    title: 'Items | Wonder Bakery Admin',
    loadComponent: () => import('./items/items-page').then((m) => m.ItemsPage),
  },
  {
    path: 'orders',
    title: 'Orders | Wonder Bakery Admin',
    loadComponent: () => import('./orders/orders-page').then((m) => m.OrdersPage),
  },
  { path: '**', redirectTo: 'items' },
];
