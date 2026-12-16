import {Component,inject,signal} from '@angular/core';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {finalize} from 'rxjs';
import {ICategory} from '../../core/interfaces/category.interface';
import {CategoryService} from '../../core/services/category.service';
import {ConfirmService} from '../../core/services/confirm.service';
import {ToastService} from '../../core/services/toast.service';
import {toFormData} from '../../core/utils/form-data';
import {FieldError} from '../../shared/field-error';
import {ImageInput} from '../../shared/image-input';
import {ImageUrlPipe} from '../../shared/image-url.pipe';
import {Modal} from '../../shared/modal';

@Component({
    selector:'app-admin-categories',
    imports:[ReactiveFormsModule,FieldError,ImageInput,ImageUrlPipe,Modal],
    templateUrl:'./categories.html'
})
export class AdminCategories{
    private readonly _categories=inject(CategoryService);
    private readonly _confirm=inject(ConfirmService);
    private readonly _toast=inject(ToastService);
    protected readonly myList=signal<ICategory[]|null>(null);
    // null = closed, 'new' = add, a category = edit
    protected readonly myEdit=signal<ICategory|'new'|null>(null);
    protected readonly isBusy=signal(false);
    protected myImage:File|null=null;
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        name:['',[Validators.required,Validators.minLength(2),Validators.maxLength(60)]],
        isAvailable:[true]
    });

    constructor(){
        this.load();
    }

    protected load():void{
        this._categories.getAll(true).subscribe({next:(myList)=>this.myList.set(myList),error:()=>undefined});
    }

    protected open(myCategory:ICategory|'new'):void{
        this.myImage=null;
        this.myForm.reset(myCategory==='new'?undefined:{name:myCategory.name,isAvailable:myCategory.isAvailable});
        this.myEdit.set(myCategory);
    }

    protected save():void{
        const myEdit=this.myEdit();
        this.myForm.markAllAsTouched();
        if(!myEdit||this.myForm.invalid) return;
        const myBody=toFormData(this.myForm.getRawValue(),this.myImage);
        this.isBusy.set(true);
        (myEdit==='new'?this._categories.add(myBody):this._categories.update(myEdit._id,myBody))
            .pipe(finalize(()=>this.isBusy.set(false)))
            .subscribe({
                next:()=>{
                    this._toast.success(myEdit==='new'?'Category added':'Category saved');
                    this.myEdit.set(null);
                    this.load();
                },
                error:()=>undefined
            });
    }

    protected async delete(myCategory:ICategory):Promise<void>{
        if(!await this._confirm.ask(`Delete ${myCategory.name}?`,'All its subcategories and products will be deleted too.','Delete category')) return;
        this._categories.delete(myCategory._id).subscribe({
            next:()=>{
                this._toast.success('Category deleted');
                this.load();
            },
            error:()=>undefined
        });
    }
}
