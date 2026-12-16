import {Injectable,computed,effect,inject,signal,untracked} from '@angular/core';
import {EMPTY,Observable,of,switchMap,tap} from 'rxjs';
import {ICart,IGuestItem} from '../interfaces/cart.interface';
import {IProduct} from '../interfaces/product.interface';
import {ApiService,silent} from './api.service';
import {AuthService} from './auth.service';
import {StorageService} from './storage.service';
import {ToastService} from './toast.service';

const myGuestKey='np_cart';
const myEmptyCart:ICart={items:[],count:0,total:0,hasPriceChanges:false,hasStockProblem:false,removedCount:0};

// A logged in user has a cart in the database. A guest has one in local storage,
// and it moves to the database after login.
@Injectable({providedIn:'root'})
export class CartService{
    private readonly _api=inject(ApiService);
    private readonly _auth=inject(AuthService);
    private readonly _storage=inject(StorageService);
    private readonly _toast=inject(ToastService);
    private readonly _myCart=signal<ICart|null>(null);

    // null means the cart is still loading
    readonly myCart=this._myCart.asReadonly();
    readonly myCount=computed(()=>this._myCart()?.count??0);

    constructor(){
        if(!this._storage.isBrowser) return;
        effect(()=>{
            if(!this._auth.isReady()) return;
            const myUserId=this._auth.myUser()?._id;
            untracked(()=>this._sync(!!myUserId));
        });
    }

    load():Observable<ICart>{
        return this._save(this._isUser?this._api.get<ICart>('/cart'):this._preview(this._readGuest(),true));
    }

    add(myProduct:IProduct,qty=1):Observable<ICart>{
        const myRequest=this._isUser
            ?this._api.post<ICart>('/cart',{product:myProduct._id,qty})
            :this._changeGuest(myProduct._id,(myItem)=>({
                product:myProduct._id,
                qty:(myItem?.qty??0)+qty,
                priceAtAdd:myItem?.priceAtAdd??myProduct.price
            }));
        return this._save(myRequest).pipe(tap(()=>this._toast.success(`${myProduct.name} is in your cart`)));
    }

    setQty(myProductId:string,qty:number):Observable<ICart>{
        return this._save(this._isUser
            ?this._api.patch<ICart>(`/cart/${myProductId}`,{qty})
            :this._changeGuest(myProductId,(myItem)=>myItem&&{...myItem,qty}));
    }

    remove(myProductId:string):Observable<ICart>{
        return this._save(this._isUser
            ?this._api.delete<ICart>(`/cart/${myProductId}`)
            :this._preview(this._readGuest().filter((myItem)=>myItem.product!==myProductId)));
    }

    acceptPrices():Observable<ICart>{
        if(this._isUser) return this._save(this._api.post<ICart>('/cart/accept-prices'));
        const myItems=(this._myCart()?.items??[]).map((myItem)=>({product:myItem.product._id,qty:myItem.qty,priceAtAdd:myItem.currentPrice}));
        return this._save(this._preview(myItems));
    }

    private get _isUser():boolean{
        return !!this._auth.myUser();
    }

    private _save(myRequest:Observable<ICart>):Observable<ICart>{
        return myRequest.pipe(tap((myCart)=>this._myCart.set(myCart)));
    }

    // Runs when somebody logs in or out
    private _sync(isUser:boolean):void{
        const myGuest=this._readGuest();
        if(!isUser||!myGuest.length){
            this.load().subscribe({error:()=>this._myCart.set(myEmptyCart)});
            return;
        }
        this._storage.remove(myGuestKey);
        this._save(this._api.post<ICart>('/cart/merge',{items:myGuest})).subscribe({
            next:({adjusted})=>{
                if(adjusted?.length) this._toast.error(`We have less than you asked for: ${adjusted.join(', ')}`);
            },
            error:()=>{
                this._storage.set(myGuestKey,myGuest);
                this._myCart.set(myEmptyCart);
            }
        });
    }

    private _readGuest():IGuestItem[]{
        const myItems=this._storage.get<IGuestItem[]>(myGuestKey);
        if(!Array.isArray(myItems)) return [];
        return myItems.filter((myItem)=>/^[0-9a-f]{24}$/.test(myItem?.product)&&Number.isInteger(myItem.qty)&&myItem.qty>0&&myItem.priceAtAdd>=0);
    }

    // Asks the API for today's prices, and keeps only products that are still sold
    private _preview(myItems:IGuestItem[],isSilent=false):Observable<ICart>{
        const myRequest=myItems.length?this._api.post<ICart>('/cart/preview',{items:myItems},isSilent?silent():undefined):of(myEmptyCart);
        return myRequest.pipe(tap((myCart)=>this._storage.set(myGuestKey,
            myCart.items.map(({product,qty,priceAtAdd})=>({product:product._id,qty,priceAtAdd})))));
    }

    private _changeGuest(myProductId:string,myChange:(myItem?:IGuestItem)=>IGuestItem|undefined):Observable<ICart>{
        const myItems=this._readGuest();
        const myOld=myItems.find((myItem)=>myItem.product===myProductId);
        const myNew=myChange(myOld);
        if(!myNew) return EMPTY;
        const myNext=myOld?myItems.map((myItem)=>myItem===myOld?myNew:myItem):[...myItems,myNew];
        return this._preview(myNext).pipe(switchMap((myCart)=>{
            const myLine=myCart.items.find((myItem)=>myItem.product._id===myProductId);
            // Going down is always fine. Going up needs stock.
            if(!myLine||myLine.enoughStock||myNew.qty<=(myOld?.qty??0)) return of(myCart);
            this._toast.error(myLine.product.outOfStock?`${myLine.product.name} is out of stock`
                :myLine.product.stock?`Only ${myLine.product.stock} left of ${myLine.product.name}`
                :`We do not have that many of ${myLine.product.name}`);
            return this._preview(myItems).pipe(tap((myBack)=>this._myCart.set(myBack)),switchMap(()=>EMPTY));
        }));
    }
}
