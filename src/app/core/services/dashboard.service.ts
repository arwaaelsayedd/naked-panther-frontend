import {Injectable,inject,signal} from '@angular/core';
import {Observable} from 'rxjs';
import {IOverview,ISalesReport} from '../interfaces/dashboard.interface';
import {ApiService,silent} from './api.service';

@Injectable({providedIn:'root'})
export class DashboardService{
    private readonly _api=inject(ApiService);
    // Shared by the overview page and the numbers in the side menu
    readonly myOverview=signal<IOverview|null>(null);

    refresh():void{
        this._api.get<IOverview>('/dashboard/overview',{},silent()).subscribe({
            next:(myOverview)=>this.myOverview.set(myOverview),
            error:()=>undefined
        });
    }

    getSales(from:string,to:string,compare:boolean):Observable<ISalesReport>{
        return this._api.get('/dashboard/sales',{from,to,compare});
    }
}
