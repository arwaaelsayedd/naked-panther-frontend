import {Component,inject,input,signal} from '@angular/core';
import {takeUntilDestroyed,toObservable} from '@angular/core/rxjs-interop';
import {Title} from '@angular/platform-browser';
import {RouterLink} from '@angular/router';
import {catchError,forkJoin,of,switchMap} from 'rxjs';
import {ICategoryDetails} from '../../core/interfaces/category.interface';
import {IProduct} from '../../core/interfaces/product.interface';
import {CategoryService} from '../../core/services/category.service';
import {ProductService} from '../../core/services/product.service';
import {ImageUrlPipe} from '../../shared/image-url.pipe';
import {ProductCard} from '../../shared/product-card';
import {NotFound} from '../not-found/not-found';

@Component({
    selector:'app-category',
    imports:[RouterLink,ImageUrlPipe,ProductCard,NotFound],
    templateUrl:'./category.html'
})
export class Category{
    private readonly _categories=inject(CategoryService);
    private readonly _products=inject(ProductService);
    private readonly _title=inject(Title);
    readonly slug=input.required<string>();
    // undefined = loading, null = not found
    protected readonly myCategory=signal<ICategoryDetails|null|undefined>(undefined);
    protected readonly myProducts=signal<IProduct[]>([]);

    constructor(){
        toObservable(this.slug).pipe(
            switchMap((mySlug)=>forkJoin({
                myCategory:this._categories.getOne(mySlug),
                myPage:this._products.getAll({category:mySlug,limit:8})
            }).pipe(catchError(()=>of(null)))),
            takeUntilDestroyed()
        ).subscribe((res)=>{
            this.myCategory.set(res?.myCategory??null);
            this.myProducts.set(res?.myPage.items??[]);
            if(res) this._title.setTitle(`${res.myCategory.name} | Naked Panther`);
        });
    }
}
