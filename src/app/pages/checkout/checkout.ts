import {Component,computed,inject,signal} from '@angular/core';
import {Router,RouterLink} from '@angular/router';
import {finalize} from 'rxjs';
import {IAddress} from '../../core/interfaces/user.interface';
import {AuthService} from '../../core/services/auth.service';
import {CartService} from '../../core/services/cart.service';
import {OrderService} from '../../core/services/order.service';
import {AddressForm} from '../../shared/address-form';
import {MoneyPipe} from '../../shared/money.pipe';

@Component({
    selector:'app-checkout',
    imports:[RouterLink,AddressForm,MoneyPipe],
    templateUrl:'./checkout.html'
})
export class Checkout{
    private readonly _auth=inject(AuthService);
    private readonly _orders=inject(OrderService);
    private readonly _router=inject(Router);
    protected readonly _cart=inject(CartService);
    protected readonly myAddresses=computed(()=>this._auth.myUser()?.addresses??[]);
    private readonly _myChoice=signal<string|null>(null);
    protected readonly mySelectedId=computed(()=>{
        const myList=this.myAddresses();
        return (myList.find((myItem)=>myItem._id===this._myChoice())??myList.find((myItem)=>myItem.isDefault)??myList[0])?._id;
    });
    protected readonly isAdding=signal(false);
    protected readonly isBusy=signal(false);

    protected choose(myId:string):void{
        this._myChoice.set(myId);
    }

    protected addressAdded(myList:IAddress[]):void{
        this.choose(myList[myList.length-1]._id);
        this.isAdding.set(false);
    }

    protected placeOrder():void{
        const myId=this.mySelectedId();
        if(!myId||this.isBusy()) return;
        this.isBusy.set(true);
        this._orders.place(myId).pipe(finalize(()=>this.isBusy.set(false))).subscribe({
            next:({orderNo})=>{
                this._cart.load().subscribe({error:()=>undefined});
                this._router.navigate(['/profile'],{queryParams:{placed:orderNo}});
            },
            // The price or the stock changed. The fresh cart shows what is different.
            error:()=>this._cart.load().subscribe({error:()=>undefined})
        });
    }
}
