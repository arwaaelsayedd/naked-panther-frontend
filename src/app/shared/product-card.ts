import {Component,computed,inject,input,signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {finalize} from 'rxjs';
import {IProduct} from '../core/interfaces/product.interface';
import {CartService} from '../core/services/cart.service';
import {ImageUrlPipe} from './image-url.pipe';
import {MoneyPipe} from './money.pipe';

@Component({
    selector:'app-product-card',
    imports:[RouterLink,ImageUrlPipe,MoneyPipe],
    host:{class:'block min-w-0'},
    template:`
        <article class="group relative">
            <div class="relative overflow-hidden rounded-md bg-pelt">
                <img [src]="myProduct().image|imageUrl" alt="" width="800" height="1000" loading="lazy"
                     class="aspect-4/5 w-full object-cover" [class.opacity-50]="myProduct().outOfStock">
                @if(myNote();as myText){
                    <span class="absolute top-3 left-3 rounded-full bg-night px-3 py-1 text-xs font-medium">{{myText}}</span>
                }
            </div>
            <div class="mt-3 flex items-start justify-between gap-3">
                <div class="min-w-0">
                    <h3 class="font-medium">
                        <a [routerLink]="['/products',myProduct().slug]" class="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{{myProduct().name}}</a>
                    </h3>
                    <p class="mt-0.5 text-ash">{{myProduct().price|money}}</p>
                </div>
                @if(!myProduct().outOfStock){
                    <button type="button" (click)="add()" [disabled]="isBusy()" [attr.aria-label]="'Add '+myProduct().name+' to cart'"
                            class="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border border-line text-xl leading-none transition-colors hover:border-rose hover:bg-rose hover:text-night disabled:opacity-50">
                        <svg viewBox="0 0 20 20" class="size-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 3v14M3 10h14"/></svg>
                    </button>
                }
            </div>
        </article>`
})
export class ProductCard{
    private readonly _cart=inject(CartService);
    readonly myProduct=input.required<IProduct>();
    protected readonly isBusy=signal(false);
    // Only the most useful note shows
    protected readonly myNote=computed(()=>{
        const {outOfStock,stock,newArrival}=this.myProduct();
        if(outOfStock) return 'Out of stock';
        if(stock&&stock<=3) return `Only ${stock} left`;
        return newArrival?'New':'';
    });

    protected add():void{
        this.isBusy.set(true);
        this._cart.add(this.myProduct()).pipe(finalize(()=>this.isBusy.set(false))).subscribe({error:()=>undefined});
    }
}
