import {Component,inject,signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {Observable,finalize} from 'rxjs';
import {ICart,ICartItem} from '../../core/interfaces/cart.interface';
import {AuthService} from '../../core/services/auth.service';
import {CartService} from '../../core/services/cart.service';
import {ImageUrlPipe} from '../../shared/image-url.pipe';
import {MoneyPipe} from '../../shared/money.pipe';

@Component({
    selector:'app-cart',
    imports:[RouterLink,ImageUrlPipe,MoneyPipe],
    templateUrl:'./cart.html'
})
export class Cart{
    protected readonly _auth=inject(AuthService);
    protected readonly _cart=inject(CartService);
    protected readonly isBusy=signal(false);
    protected readonly myRemovedCount=signal(0);

    constructor(){
        // Prices can change while the website is open, so we ask again every time
        if(this._auth.isReady()) this._cart.load().subscribe({
            next:({removedCount})=>this.myRemovedCount.set(removedCount),
            error:()=>undefined
        });
    }

    protected setQty(myItem:ICartItem,qty:number):void{
        this._run(this._cart.setQty(myItem.product._id,qty));
    }

    protected remove(myItem:ICartItem):void{
        this._run(this._cart.remove(myItem.product._id));
    }

    protected acceptPrices():void{
        this._run(this._cart.acceptPrices());
    }

    private _run(myRequest:Observable<ICart>):void{
        this.isBusy.set(true);
        myRequest.pipe(finalize(()=>this.isBusy.set(false))).subscribe({error:()=>undefined});
    }
}
