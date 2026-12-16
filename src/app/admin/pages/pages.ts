import {Component,inject,signal} from '@angular/core';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {finalize} from 'rxjs';
import {IStaticPage,myPageSlugs} from '../../core/interfaces/content.interface';
import {ContentService} from '../../core/services/content.service';
import {ToastService} from '../../core/services/toast.service';
import {FieldError} from '../../shared/field-error';

@Component({
    selector:'app-admin-pages',
    imports:[ReactiveFormsModule,RouterLink,FieldError],
    templateUrl:'./pages.html'
})
export class AdminPages{
    private readonly _content=inject(ContentService);
    private readonly _toast=inject(ToastService);
    private _myPages:IStaticPage[]=[];
    protected readonly mySlugs=myPageSlugs;
    protected readonly mySlug=signal('');
    protected readonly isBusy=signal(false);
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        title:['',[Validators.required,Validators.minLength(2),Validators.maxLength(120)]],
        content:['',[Validators.required,Validators.minLength(2),Validators.maxLength(50000)]]
    });

    constructor(){
        this._content.getPages().subscribe({
            next:(myPages)=>{
                this._myPages=myPages;
                this.open(myPageSlugs[0].slug);
            },
            error:()=>undefined
        });
    }

    protected open(mySlug:string):void{
        const myPage=this._myPages.find((myItem)=>myItem.slug===mySlug);
        this.myForm.reset({
            title:myPage?.title??myPageSlugs.find((myItem)=>myItem.slug===mySlug)?.label,
            content:myPage?.content??''
        });
        this.mySlug.set(mySlug);
    }

    protected save():void{
        this.myForm.markAllAsTouched();
        if(this.myForm.invalid) return;
        this.isBusy.set(true);
        this._content.savePage(this.mySlug(),this.myForm.getRawValue()).pipe(finalize(()=>this.isBusy.set(false))).subscribe({
            next:(myPage)=>{
                this._myPages=[...this._myPages.filter((myItem)=>myItem.slug!==myPage.slug),myPage];
                this._toast.success('Page saved');
            },
            error:()=>undefined
        });
    }
}
