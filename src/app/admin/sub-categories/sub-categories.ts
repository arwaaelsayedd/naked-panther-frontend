import {Component,inject,signal} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {catchError,finalize,of} from 'rxjs';
import {ICategory,ISubCategory} from '../../core/interfaces/category.interface';
import {CategoryService} from '../../core/services/category.service';
import {ConfirmService} from '../../core/services/confirm.service';
import {SubCategoryService} from '../../core/services/sub-category.service';
import {ToastService} from '../../core/services/toast.service';
import {toFormData} from '../../core/utils/form-data';
import {FieldError} from '../../shared/field-error';
import {ImageInput} from '../../shared/image-input';
import {ImageUrlPipe} from '../../shared/image-url.pipe';
import {Modal} from '../../shared/modal';

@Component({
    selector:'app-admin-sub-categories',
    imports:[ReactiveFormsModule,FieldError,ImageInput,ImageUrlPipe,Modal],
    templateUrl:'./sub-categories.html'
})
export class AdminSubCategories{
    private readonly _subCategories=inject(SubCategoryService);
    private readonly _confirm=inject(ConfirmService);
    private readonly _toast=inject(ToastService);
    protected readonly myCategories=toSignal(inject(CategoryService).getAll(true).pipe(catchError(()=>of<ICategory[]>([]))),{initialValue:[]});
    protected readonly myList=signal<ISubCategory[]|null>(null);
    // null = closed, 'new' = add, a subcategory = edit
    protected readonly myEdit=signal<ISubCategory|'new'|null>(null);
    protected readonly isBusy=signal(false);
    protected myImage:File|null=null;
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        name:['',[Validators.required,Validators.minLength(2),Validators.maxLength(60)]],
        category:['',Validators.required],
        isAvailable:[true]
    });

    constructor(){
        this.load();
    }

    protected load():void{
        this._subCategories.getAll(true).subscribe({next:(myList)=>this.myList.set(myList),error:()=>undefined});
    }

    protected open(mySub:ISubCategory|'new'):void{
        this.myImage=null;
        this.myForm.reset(mySub==='new'?undefined:{name:mySub.name,category:mySub.category._id,isAvailable:mySub.isAvailable});
        this.myEdit.set(mySub);
    }

    protected save():void{
        const myEdit=this.myEdit();
        this.myForm.markAllAsTouched();
        if(!myEdit||this.myForm.invalid) return;
        const myBody=toFormData(this.myForm.getRawValue(),this.myImage);
        this.isBusy.set(true);
        (myEdit==='new'?this._subCategories.add(myBody):this._subCategories.update(myEdit._id,myBody))
            .pipe(finalize(()=>this.isBusy.set(false)))
            .subscribe({
                next:()=>{
                    this._toast.success(myEdit==='new'?'Subcategory added':'Subcategory saved');
                    this.myEdit.set(null);
                    this.load();
                },
                error:()=>undefined
            });
    }

    protected async delete(mySub:ISubCategory):Promise<void>{
        if(!await this._confirm.ask(`Delete ${mySub.name}?`,'All its products will be deleted too.','Delete subcategory')) return;
        this._subCategories.delete(mySub._id).subscribe({
            next:()=>{
                this._toast.success('Subcategory deleted');
                this.load();
            },
            error:()=>undefined
        });
    }
}
