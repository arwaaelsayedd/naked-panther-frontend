import {Component,computed,inject,signal} from '@angular/core';
import {Router,RouterLink,RouterLinkActive,RouterOutlet} from '@angular/router';
import {AuthService} from '../core/services/auth.service';
import {DashboardService} from '../core/services/dashboard.service';

@Component({
    selector:'app-admin-layout',
    imports:[RouterOutlet,RouterLink,RouterLinkActive],
    templateUrl:'./admin-layout.html'
})
export class AdminLayout{
    private readonly _router=inject(Router);
    private readonly _dashboard=inject(DashboardService);
    protected readonly _auth=inject(AuthService);
    protected readonly isMenuOpen=signal(false);
    protected readonly myGroups=computed(()=>{
        const myCounts=this._dashboard.myOverview();
        return [
            {title:'Store',links:[
                {path:'/admin',label:'Overview',count:0},
                {path:'/admin/sales',label:'Sales report',count:0},
                {path:'/admin/orders',label:'Orders',count:myCounts?.pendingOrders??0}
            ]},
            {title:'Clothes',links:[
                {path:'/admin/products',label:'Products',count:0},
                {path:'/admin/categories',label:'Categories',count:0},
                {path:'/admin/subcategories',label:'Subcategories',count:0}
            ]},
            {title:'People',links:[
                {path:'/admin/reviews',label:'Reviews',count:myCounts?.pendingTestimonials??0},
                {path:'/admin/messages',label:'Messages',count:myCounts?.unseenMessages??0},
                {path:'/admin/users',label:'Users',count:0}
            ]},
            {title:'Website',links:[
                {path:'/admin/faqs',label:'Questions',count:0},
                {path:'/admin/pages',label:'Pages',count:0},
                {path:'/admin/content',label:'Home, about and links',count:0}
            ]}
        ];
    });

    constructor(){
        this._dashboard.refresh();
    }

    protected logout():void{
        this._auth.logout();
        this._router.navigateByUrl('/');
    }
}
