import {Component,computed,inject,input,signal} from '@angular/core';
import {takeUntilDestroyed,toObservable,toSignal} from '@angular/core/rxjs-interop';
import {Router} from '@angular/router';
import {catchError,of,switchMap,tap} from 'rxjs';
import {IPage} from '../../core/interfaces/api.interface';
import {ICategory,ISubCategory} from '../../core/interfaces/category.interface';
import {IProduct} from '../../core/interfaces/product.interface';
import {CategoryService} from '../../core/services/category.service';
import {ProductService} from '../../core/services/product.service';
import {SubCategoryService} from '../../core/services/sub-category.service';
import {Pagination} from '../../shared/pagination';
import {ProductCard} from '../../shared/product-card';

@Component({
    selector:'app-products',
    imports:[ProductCard,Pagination],
    templateUrl:'./products.html'
})
export class Products{
    private readonly _products=inject(ProductService);
    private readonly _router=inject(Router);

    // The filters live in the page address, so a filtered list can be shared
    readonly category=input<string>();
    readonly subCategory=input<string>();
    readonly season=input<string>();
    readonly newArrival=input<string>();
    readonly bestSeller=input<string>();
    readonly search=input<string>();
    readonly sort=input<string>();
    readonly page=input<string>();

    protected readonly mySeasons=[{value:'winter',label:'Winter'},{value:'summer',label:'Summer'},{value:'all',label:'All year'}];
    protected readonly isFilterOpen=signal(false);
    protected readonly isLoading=signal(true);
    protected readonly hasError=signal(false);
    protected readonly myPage=signal<IPage<IProduct>|null>(null);
    protected readonly myCategories=toSignal(inject(CategoryService).getAll().pipe(catchError(()=>of<ICategory[]>([]))),{initialValue:[]});
    private readonly _mySubCategories=toSignal(inject(SubCategoryService).getAll().pipe(catchError(()=>of<ISubCategory[]>([]))),{initialValue:[]});
    protected readonly mySubCategories=computed(()=>this._mySubCategories().filter((mySub)=>mySub.category?.slug===this.category()));
    protected readonly hasFilters=computed(()=>!!(this.category()||this.season()||this.newArrival()||this.bestSeller()||this.search()));
    protected readonly myTitle=computed(()=>{
        if(this.search()) return `Results for "${this.search()}"`;
        const mySub=this.mySubCategories().find((myItem)=>myItem.slug===this.subCategory());
        const myCategory=this.myCategories().find((myItem)=>myItem.slug===this.category());
        if(mySub) return `${mySub.name} for ${myCategory?.name.toLowerCase()}`;
        return myCategory?.name??'All clothes';
    });
    private readonly _myQuery=computed(()=>({
        category:this.category(),subCategory:this.subCategory(),season:this.season(),
        newArrival:this.newArrival(),bestSeller:this.bestSeller(),
        search:this.search(),sort:this.sort(),page:Math.max(1,Math.floor(Number(this.page()))||1),limit:12
    }));

    constructor(){
        toObservable(this._myQuery).pipe(
            tap(()=>{
                this.isLoading.set(true);
                this.hasError.set(false);
            }),
            switchMap((myQuery)=>this._products.getAll(myQuery).pipe(catchError(()=>{
                this.hasError.set(true);
                return of(null);
            }))),
            takeUntilDestroyed()
        ).subscribe((myPage)=>{
            this.myPage.set(myPage);
            this.isLoading.set(false);
        });
    }

    // A new filter always goes back to page 1
    protected setFilter(myChange:Record<string,string|number|null>):void{
        this._router.navigate([],{queryParams:{page:null,...myChange},queryParamsHandling:'merge'});
    }

    protected clearFilters():void{
        this._router.navigate([],{queryParams:{}});
    }
}
