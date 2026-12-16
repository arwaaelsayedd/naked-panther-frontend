import {Routes} from '@angular/router';

export const adminRoutes:Routes=[
    {path:'',title:'Dashboard',loadComponent:()=>import('./overview/overview').then((m)=>m.AdminOverview)},
    {path:'sales',title:'Sales report',loadComponent:()=>import('./sales/sales').then((m)=>m.AdminSales)},
    {path:'orders',title:'Orders',loadComponent:()=>import('./orders/orders').then((m)=>m.AdminOrders)},
    {path:'products',title:'Manage products',loadComponent:()=>import('./products/products').then((m)=>m.AdminProducts)},
    {path:'categories',title:'Manage categories',loadComponent:()=>import('./categories/categories').then((m)=>m.AdminCategories)},
    {path:'subcategories',title:'Manage subcategories',loadComponent:()=>import('./sub-categories/sub-categories').then((m)=>m.AdminSubCategories)},
    {path:'reviews',title:'Manage reviews',loadComponent:()=>import('./reviews/reviews').then((m)=>m.AdminReviews)},
    {path:'messages',title:'Messages',loadComponent:()=>import('./messages/messages').then((m)=>m.AdminMessages)},
    {path:'users',title:'Users',loadComponent:()=>import('./users/users').then((m)=>m.AdminUsers)},
    {path:'faqs',title:'Manage questions',loadComponent:()=>import('./faqs/faqs').then((m)=>m.AdminFaqs)},
    {path:'pages',title:'Manage pages',loadComponent:()=>import('./pages/pages').then((m)=>m.AdminPages)},
    {path:'content',title:'Home, about and links',loadComponent:()=>import('./content/content').then((m)=>m.AdminContent)},
    {path:'**',title:'Page not found',loadComponent:()=>import('../pages/not-found/not-found').then((m)=>m.NotFound)}
];
