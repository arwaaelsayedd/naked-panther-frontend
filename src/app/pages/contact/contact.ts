import {Component,inject,signal} from '@angular/core';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {finalize} from 'rxjs';
import {MessageService} from '../../core/services/message.service';
import {FieldError} from '../../shared/field-error';

@Component({
    selector:'app-contact',
    imports:[ReactiveFormsModule,RouterLink,FieldError],
    templateUrl:'./contact.html'
})
export class Contact{
    private readonly _messages=inject(MessageService);
    protected readonly isBusy=signal(false);
    protected readonly isSent=signal(false);
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        name:['',[Validators.required,Validators.minLength(2),Validators.maxLength(60)]],
        email:['',[Validators.required,Validators.email]],
        subject:['',Validators.maxLength(120)],
        message:['',[Validators.required,Validators.minLength(5),Validators.maxLength(3000)]]
    });

    protected send():void{
        this.myForm.markAllAsTouched();
        if(this.myForm.invalid) return;
        this.isBusy.set(true);
        this._messages.send(this.myForm.getRawValue()).pipe(finalize(()=>this.isBusy.set(false)))
            .subscribe({next:()=>this.isSent.set(true),error:()=>undefined});
    }
}
