import {Routes} from '@angular/router';
import {adminGuard} from './core/guards/admin.guard';
import {authGuard} from './core/guards/auth.guard';
import {guestGuard} from './core/guards/guest.guard';

export const routes:Routes=[
    {
        path:'admin',
        title:'Admin',
        canActivate:[adminGuard],
        loadComponent:()=>import('./layouts/admin-layout').then((m)=>m.AdminLayout),
        loadChildren:()=>import('./admin/admin.routes').then((m)=>m.adminRoutes)
    },
    {
        path:'',
        loadComponent:()=>import('./layouts/shop-layout').then((m)=>m.ShopLayout),
        children:[
            {path:'',loadComponent:()=>import('./pages/home/home').then((m)=>m.Home)},
            {path:'products',title:'Products',loadComponent:()=>import('./pages/products/products').then((m)=>m.Products)},
            {path:'products/:slug',title:'Product',loadComponent:()=>import('./pages/product-details/product-details').then((m)=>m.ProductDetails)},
            {path:'categories',title:'Categories',loadComponent:()=>import('./pages/categories/categories').then((m)=>m.Categories)},
            {path:'categories/:slug',title:'Category',loadComponent:()=>import('./pages/category/category').then((m)=>m.Category)},
            {path:'cart',title:'Cart',loadComponent:()=>import('./pages/cart/cart').then((m)=>m.Cart)},
            {path:'checkout',title:'Checkout',canActivate:[authGuard],loadComponent:()=>import('./pages/checkout/checkout').then((m)=>m.Checkout)},
            {path:'login',title:'Log in',canActivate:[guestGuard],loadComponent:()=>import('./pages/login/login').then((m)=>m.Login)},
            {path:'signup',title:'Sign up',canActivate:[guestGuard],loadComponent:()=>import('./pages/signup/signup').then((m)=>m.Signup)},
            {path:'profile',title:'My profile',canActivate:[authGuard],loadComponent:()=>import('./pages/profile/profile').then((m)=>m.Profile)},
            {path:'about',title:'About',loadComponent:()=>import('./pages/about/about').then((m)=>m.About)},
            {path:'contact',title:'Contact',loadComponent:()=>import('./pages/contact/contact').then((m)=>m.Contact)},
            {path:'faq',title:'Questions',loadComponent:()=>import('./pages/faq/faq').then((m)=>m.Faq)},
            {path:'pages/:slug',loadComponent:()=>import('./pages/static-page/static-page').then((m)=>m.StaticPage)},
            {path:'**',title:'Page not found',loadComponent:()=>import('./pages/not-found/not-found').then((m)=>m.NotFound)}
        ]
    }
];
