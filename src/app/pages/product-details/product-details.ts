import {Component,computed,inject,input,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {HttpErrorResponse} from '@angular/common/http';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {takeUntilDestroyed,toObservable} from '@angular/core/rxjs-interop';
import {Title} from '@angular/platform-browser';
import {RouterLink} from '@angular/router';
import {catchError,finalize,of,switchMap,tap} from 'rxjs';
import {IPage} from '../../core/interfaces/api.interface';
import {IProduct,IProductDetails} from '../../core/interfaces/product.interface';
import {IReview} from '../../core/interfaces/testimonial.interface';
import {AuthService} from '../../core/services/auth.service';
import {CartService} from '../../core/services/cart.service';
import {ProductService} from '../../core/services/product.service';
import {TestimonialService} from '../../core/services/testimonial.service';
import {FieldError} from '../../shared/field-error';
import {ImageUrlPipe} from '../../shared/image-url.pipe';
import {MoneyPipe} from '../../shared/money.pipe';
import {Pagination} from '../../shared/pagination';
import {ProductCard} from '../../shared/product-card';
import {Rating} from '../../shared/rating';
import {NotFound} from '../not-found/not-found';

const mySeasonText={winter:'Made for winter',summer:'Made for summer',all:'Good all year'};

@Component({
    selector:'app-product-details',
    imports:[RouterLink,ReactiveFormsModule,DatePipe,ImageUrlPipe,MoneyPipe,ProductCard,Pagination,Rating,FieldError,NotFound],
    templateUrl:'./product-details.html'
})
export class ProductDetails{
    private readonly _products=inject(ProductService);
    private readonly _testimonials=inject(TestimonialService);
    private readonly _cart=inject(CartService);
    private readonly _title=inject(Title);
    protected readonly _auth=inject(AuthService);

    readonly slug=input.required<string>();
    protected readonly myState=signal<'loading'|'ready'|'missing'|'error'>('loading');
    protected readonly myProduct=signal<IProductDetails|null>(null);
    protected readonly myRelated=signal<IProduct[]>([]);
    protected readonly myReviews=signal<IPage<IReview>|null>(null);
    protected readonly myQty=signal(1);
    protected readonly isBusy=signal(false);
    protected readonly isSending=signal(false);
    protected readonly isReviewSent=signal(false);
    protected readonly mySeason=computed(()=>mySeasonText[this.myProduct()?.season??'all']);
    protected readonly myMaxQty=computed(()=>this.myProduct()?.stock??50);
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        rank:[0,Validators.min(1)],
        message:['',[Validators.required,Validators.minLength(3),Validators.maxLength(1000)]]
    });

    constructor(){
        toObservable(this.slug).pipe(
            tap(()=>this._reset()),
            switchMap((mySlug)=>this._products.getOne(mySlug).pipe(catchError((myError:HttpErrorResponse)=>{
                this.myState.set(myError.status===404?'missing':'error');
                return of(null);
            }))),
            takeUntilDestroyed()
        ).subscribe((myProduct)=>{
            this.myProduct.set(myProduct);
            if(!myProduct) return;
            this.myState.set('ready');
            this._title.setTitle(`${myProduct.name} | Naked Panther`);
            this.loadReviews();
            this._products.getRelated(myProduct.slug).subscribe({next:(myList)=>this.myRelated.set(myList),error:()=>undefined});
        });
    }

    protected changeQty(myStep:number):void{
        this.myQty.update((myQty)=>Math.min(this.myMaxQty(),Math.max(1,myQty+myStep)));
    }

    protected addToCart(myProduct:IProduct):void{
        this.isBusy.set(true);
        this._cart.add(myProduct,this.myQty()).pipe(finalize(()=>this.isBusy.set(false)))
            .subscribe({next:()=>this.myQty.set(1),error:()=>undefined});
    }

    protected loadReviews(myPage=1):void{
        const myId=this.myProduct()?._id;
        if(myId) this._testimonials.getForProduct(myId,myPage).subscribe({next:(myList)=>this.myReviews.set(myList),error:()=>undefined});
    }

    protected sendReview(myProduct:IProduct):void{
        this.myForm.markAllAsTouched();
        if(this.myForm.invalid) return;
        this.isSending.set(true);
        this._testimonials.send({product:myProduct._id,...this.myForm.getRawValue()})
            .pipe(finalize(()=>this.isSending.set(false)))
            .subscribe({next:()=>this.isReviewSent.set(true),error:()=>undefined});
    }

    private _reset():void{
        this.myState.set('loading');
        this.myRelated.set([]);
        this.myReviews.set(null);
        this.myQty.set(1);
        this.isReviewSent.set(false);
        this.myForm.reset();
    }
}
