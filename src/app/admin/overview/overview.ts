import {Component,inject} from '@angular/core';
import {DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {toSignal} from '@angular/core/rxjs-interop';
import {catchError,of} from 'rxjs';
import {AuthService} from '../../core/services/auth.service';
import {DashboardService} from '../../core/services/dashboard.service';
import {OrderService} from '../../core/services/order.service';
import {addDays,toDay} from '../../core/utils/day';
import {MoneyPipe} from '../../shared/money.pipe';
import {SalesChart} from '../../shared/sales-chart';

@Component({
    selector:'app-admin-overview',
    imports:[RouterLink,DatePipe,MoneyPipe,SalesChart],
    templateUrl:'./overview.html'
})
export class AdminOverview{
    private readonly _dashboard=inject(DashboardService);
    private readonly _myToday=toDay(new Date());
    protected readonly _auth=inject(AuthService);
    protected readonly myCounts=this._dashboard.myOverview;
    protected readonly mySales=toSignal(this._dashboard.getSales(addDays(this._myToday,-29),this._myToday,false).pipe(catchError(()=>of(null))));
    protected readonly myPending=toSignal(inject(OrderService).getAll({status:'pending',limit:5}).pipe(catchError(()=>of(null))));

    constructor(){
        this._dashboard.refresh();
    }
}
