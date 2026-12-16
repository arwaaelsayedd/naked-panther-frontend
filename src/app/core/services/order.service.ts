import {Injectable,inject} from '@angular/core';
import {Observable} from 'rxjs';
import {IPage,IParams} from '../interfaces/api.interface';
import {IAdminOrder,IOrder,IOrderStatus} from '../interfaces/order.interface';
import {ApiService} from './api.service';

@Injectable({providedIn:'root'})
export class OrderService{
    private readonly _api=inject(ApiService);

    place(addressId:string):Observable<IOrder>{
        return this._api.post('/orders',{addressId});
    }

    getMine(page:number):Observable<IPage<IOrder>>{
        return this._api.get('/orders/me',{page,limit:5});
    }

    cancel(myId:string):Observable<IOrder>{
        return this._api.patch(`/orders/me/${myId}/cancel`);
    }

    getAll(myQuery:IParams):Observable<IPage<IAdminOrder>>{
        return this._api.get('/orders',myQuery);
    }

    setStatus(myId:string,status:IOrderStatus):Observable<IAdminOrder>{
        return this._api.patch(`/orders/${myId}/status`,{status});
    }
}
