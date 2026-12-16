import {Component,computed,inject,input,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {finalize} from 'rxjs';
import {IPage} from '../../core/interfaces/api.interface';
import {IOrder} from '../../core/interfaces/order.interface';
import {IAddress} from '../../core/interfaces/user.interface';
import {AuthService} from '../../core/services/auth.service';
import {ConfirmService} from '../../core/services/confirm.service';
import {OrderService} from '../../core/services/order.service';
import {ToastService} from '../../core/services/toast.service';
import {UserService} from '../../core/services/user.service';
import {AddressForm} from '../../shared/address-form';
import {Modal} from '../../shared/modal';
import {MoneyPipe} from '../../shared/money.pipe';
import {OrderBadge} from '../../shared/order-badge';
import {Pagination} from '../../shared/pagination';

@Component({
    selector:'app-profile',
    imports:[RouterLink,DatePipe,AddressForm,Modal,MoneyPipe,OrderBadge,Pagination],
    templateUrl:'./profile.html'
})
export class Profile{
    private readonly _orders=inject(OrderService);
    private readonly _users=inject(UserService);
    private readonly _confirm=inject(ConfirmService);
    private readonly _toast=inject(ToastService);
    protected readonly _auth=inject(AuthService);
    // The number of a new order, sent by the checkout page
    readonly placed=input<string>();
    protected readonly myOrders=signal<IPage<IOrder>|null>(null);
    protected readonly myAddresses=computed(()=>this._auth.myUser()?.addresses??[]);
    // null = closed, 'new' = add, an address = edit
    protected readonly myEdit=signal<IAddress|'new'|null>(null);
    protected readonly myEditAddress=computed(()=>{
        const myEdit=this.myEdit();
        return myEdit==='new'?null:myEdit;
    });
    protected readonly isBusy=signal(false);

    constructor(){
        this.loadOrders();
    }

    protected loadOrders(myPage=1):void{
        this._orders.getMine(myPage).subscribe({next:(myList)=>this.myOrders.set(myList),error:()=>undefined});
    }

    protected async cancel(myOrder:IOrder):Promise<void>{
        if(!await this._confirm.ask('Cancel this order?',`Order ${myOrder.orderNo} will not be delivered.`,'Cancel order')) return;
        this.isBusy.set(true);
        this._orders.cancel(myOrder._id).pipe(finalize(()=>this.isBusy.set(false))).subscribe({
            next:()=>{
                this._toast.success('Order cancelled');
                this.loadOrders(this.myOrders()?.page);
            },
            // The store may have started it already, so show the new status
            error:()=>this.loadOrders(this.myOrders()?.page)
        });
    }

    protected makeDefault(myAddress:IAddress):void{
        this._users.setDefaultAddress(myAddress._id).subscribe({error:()=>undefined});
    }

    protected async deleteAddress(myAddress:IAddress):Promise<void>{
        if(!await this._confirm.ask('Delete this address?',`${myAddress.label}: ${myAddress.street}, ${myAddress.city}`,'Delete address')) return;
        this._users.deleteAddress(myAddress._id).subscribe({next:()=>this._toast.success('Address deleted'),error:()=>undefined});
    }

    protected addressSaved():void{
        this.myEdit.set(null);
        this._toast.success('Address saved');
    }
}
