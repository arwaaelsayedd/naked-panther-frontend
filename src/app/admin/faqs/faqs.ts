import {Component,inject,signal} from '@angular/core';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {finalize} from 'rxjs';
import {IFaq} from '../../core/interfaces/content.interface';
import {ConfirmService} from '../../core/services/confirm.service';
import {FaqService} from '../../core/services/faq.service';
import {ToastService} from '../../core/services/toast.service';
import {FieldError} from '../../shared/field-error';
import {Modal} from '../../shared/modal';

@Component({
    selector:'app-admin-faqs',
    imports:[ReactiveFormsModule,FieldError,Modal],
    templateUrl:'./faqs.html'
})
export class AdminFaqs{
    private readonly _faqs=inject(FaqService);
    private readonly _confirm=inject(ConfirmService);
    private readonly _toast=inject(ToastService);
    protected readonly myList=signal<IFaq[]|null>(null);
    // null = closed, 'new' = add, a question = edit
    protected readonly myEdit=signal<IFaq|'new'|null>(null);
    protected readonly isBusy=signal(false);
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        question:['',[Validators.required,Validators.minLength(3),Validators.maxLength(300)]],
        answer:['',[Validators.required,Validators.minLength(2),Validators.maxLength(3000)]],
        order:[1,[Validators.required,Validators.min(0),Validators.pattern(/^\d{1,4}$/)]]
    });

    constructor(){
        this.load();
    }

    protected load():void{
        this._faqs.getAll().subscribe({next:(myList)=>this.myList.set(myList),error:()=>undefined});
    }

    protected open(myFaq:IFaq|'new'):void{
        // A new question goes to the end
        const myLast=Math.max(0,...(this.myList()??[]).map((myItem)=>myItem.order));
        this.myForm.reset(myFaq==='new'?{order:myLast+1}:{question:myFaq.question,answer:myFaq.answer,order:myFaq.order});
        this.myEdit.set(myFaq);
    }

    protected save():void{
        const myEdit=this.myEdit();
        this.myForm.markAllAsTouched();
        if(!myEdit||this.myForm.invalid) return;
        const myBody=this.myForm.getRawValue();
        this.isBusy.set(true);
        (myEdit==='new'?this._faqs.add(myBody):this._faqs.update(myEdit._id,myBody)).pipe(finalize(()=>this.isBusy.set(false))).subscribe({
            next:()=>{
                this._toast.success(myEdit==='new'?'Question added':'Question saved');
                this.myEdit.set(null);
                this.load();
            },
            error:()=>undefined
        });
    }

    protected async delete(myFaq:IFaq):Promise<void>{
        if(!await this._confirm.ask('Delete this question?',myFaq.question,'Delete question')) return;
        this._faqs.delete(myFaq._id).subscribe({
            next:()=>{
                this._toast.success('Question deleted');
                this.load();
            },
            error:()=>undefined
        });
    }
}
