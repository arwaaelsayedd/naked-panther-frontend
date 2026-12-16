import {Component,inject,signal} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {catchError,finalize,of} from 'rxjs';
import {IPage} from '../../core/interfaces/api.interface';
import {ICategory,ISubCategory} from '../../core/interfaces/category.interface';
import {IProduct,ISeason} from '../../core/interfaces/product.interface';
import {CategoryService} from '../../core/services/category.service';
import {ConfirmService} from '../../core/services/confirm.service';
import {ProductService} from '../../core/services/product.service';
import {SubCategoryService} from '../../core/services/sub-category.service';
import {ToastService} from '../../core/services/toast.service';
import {toFormData} from '../../core/utils/form-data';
import {FieldError} from '../../shared/field-error';
import {ImageInput} from '../../shared/image-input';
import {ImageUrlPipe} from '../../shared/image-url.pipe';
import {Modal} from '../../shared/modal';
import {MoneyPipe} from '../../shared/money.pipe';
import {Pagination} from '../../shared/pagination';

@Component({
    selector:'app-admin-products',
    imports:[ReactiveFormsModule,FieldError,ImageInput,ImageUrlPipe,Modal,MoneyPipe,Pagination],
    templateUrl:'./products.html'
})
export class AdminProducts{
    private readonly _products=inject(ProductService);
    private readonly _confirm=inject(ConfirmService);
    private readonly _toast=inject(ToastService);
    protected readonly myPage=signal<IPage<IProduct>|null>(null);
    protected readonly myCategories=toSignal(inject(CategoryService).getAll(true).pipe(catchError(()=>of<ICategory[]>([]))),{initialValue:[]});
    private readonly _mySubCategories=toSignal(inject(SubCategoryService).getAll(true).pipe(catchError(()=>of<ISubCategory[]>([]))),{initialValue:[]});
    protected readonly mySearch=signal('');
    protected readonly myCategory=signal('');
    // null = closed, 'new' = add, a product = edit
    protected readonly myEdit=signal<IProduct|'new'|null>(null);
    protected readonly isBusy=signal(false);
    protected readonly isImageMissing=signal(false);
    private _myImage:File|null=null;
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        name:['',[Validators.required,Validators.minLength(2),Validators.maxLength(120)]],
        desc:['',[Validators.required,Validators.minLength(5),Validators.maxLength(3000)]],
        price:[null as number|null,[Validators.required,Validators.min(0)]],
        stock:[null as number|null,[Validators.required,Validators.min(0),Validators.pattern(/^\d+$/)]],
        slug:['',Validators.maxLength(140)],
        category:['',Validators.required],
        subCategory:['',Validators.required],
        season:['all' as ISeason],
        isAvailable:[true],
        newArrival:[false],
        bestSeller:[false]
    });

    constructor(){
        this.load();
    }

    protected load(page=1):void{
        this._products.getAll({all:true,page,limit:20,search:this.mySearch(),category:this.myCategory()})
            .subscribe({next:(myPage)=>this.myPage.set(myPage),error:()=>undefined});
    }

    protected getSubCategories():ISubCategory[]{
        return this._mySubCategories().filter((mySub)=>mySub.category?._id===this.myForm.controls.category.value);
    }

    protected getImage():string{
        const myEdit=this.myEdit();
        return myEdit&&myEdit!=='new'?myEdit.image:'';
    }

    protected open(myProduct:IProduct|'new'):void{
        this._myImage=null;
        this.isImageMissing.set(false);
        this.myForm.reset();
        if(myProduct!=='new') this.myForm.patchValue({...myProduct,category:myProduct.category?._id,subCategory:myProduct.subCategory?._id});
        this.myEdit.set(myProduct);
    }

    protected setImage(myFile:File|null):void{
        this._myImage=myFile;
        if(myFile) this.isImageMissing.set(false);
    }

    protected save():void{
        const myEdit=this.myEdit();
        this.myForm.markAllAsTouched();
        this.isImageMissing.set(myEdit==='new'&&!this._myImage);
        if(!myEdit||this.myForm.invalid||this.isImageMissing()) return;
        const myBody=toFormData(this.myForm.getRawValue(),this._myImage);
        this.isBusy.set(true);
        (myEdit==='new'?this._products.add(myBody):this._products.update(myEdit._id,myBody))
            .pipe(finalize(()=>this.isBusy.set(false)))
            .subscribe({
                next:()=>{
                    this._toast.success(myEdit==='new'?'Product added':'Product saved');
                    this.myEdit.set(null);
                    this.load(myEdit==='new'?1:this.myPage()?.page);
                },
                error:()=>undefined
            });
    }

    protected async delete(myProduct:IProduct):Promise<void>{
        if(!await this._confirm.ask('Delete this product?',`${myProduct.name} will leave the store. Old orders keep it.`,'Delete product')) return;
        this._products.delete(myProduct._id).subscribe({
            next:()=>{
                this._toast.success('Product deleted');
                this.load(this.myPage()?.page);
            },
            error:()=>undefined
        });
    }
}
