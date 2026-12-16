import {Component,computed,inject,input,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {takeUntilDestroyed,toObservable} from '@angular/core/rxjs-interop';
import {Router} from '@angular/router';
import {IPage} from '../../core/interfaces/api.interface';
import {IAdminOrder,IOrderStatus,myOrderStatuses} from '../../core/interfaces/order.interface';
import {DashboardService} from '../../core/services/dashboard.service';
import {OrderService} from '../../core/services/order.service';
import {ToastService} from '../../core/services/toast.service';
import {MoneyPipe} from '../../shared/money.pipe';
import {OrderBadge} from '../../shared/order-badge';
import {Pagination} from '../../shared/pagination';

@Component({
    selector:'app-admin-orders',
    imports:[DatePipe,MoneyPipe,OrderBadge,Pagination],
    templateUrl:'./orders.html'
})
export class AdminOrders{
    private readonly _orders=inject(OrderService);
    private readonly _dashboard=inject(DashboardService);
    private readonly _toast=inject(ToastService);
    private readonly _router=inject(Router);
    readonly status=input<string>();
    readonly search=input<string>();
    readonly page=input<string>();
    protected readonly myStatuses=myOrderStatuses;
    protected readonly myPage=signal<IPage<IAdminOrder>|null>(null);
    protected readonly myBusyId=signal('');
    private readonly _myQuery=computed(()=>({status:this.status(),search:this.search(),page:Number(this.page())||1}));

    constructor(){
        toObservable(this._myQuery).pipe(takeUntilDestroyed()).subscribe(()=>this.load());
    }

    protected load():void{
        this._orders.getAll(this._myQuery()).subscribe({next:(myPage)=>this.myPage.set(myPage),error:()=>undefined});
    }

    protected setFilter(myChange:Record<string,string|number|null>):void{
        this._router.navigate([],{queryParams:{page:null,...myChange},queryParamsHandling:'merge'});
    }

    protected setStatus(myOrder:IAdminOrder,mySelect:HTMLSelectElement):void{
        this.myBusyId.set(myOrder._id);
        this._orders.setStatus(myOrder._id,mySelect.value as IOrderStatus).subscribe({
            next:(myNew)=>{
                this.myPage.update((myPage)=>myPage&&{...myPage,items:myPage.items.map((myItem)=>myItem._id===myNew._id?myNew:myItem)});
                this.myBusyId.set('');
                this._toast.success(`Order ${myNew.orderNo} is updated`);
                this._dashboard.refresh();
            },
            error:()=>{
                // For example: not enough stock to open the order again
                mySelect.value=myOrder.status;
                this.myBusyId.set('');
            }
        });
    }
}
