import {Component,inject,input,signal} from '@angular/core';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {Router,RouterLink} from '@angular/router';
import {finalize} from 'rxjs';
import {AuthService} from '../../core/services/auth.service';
import {passwordRules} from '../../core/utils/validators';
import {FieldError} from '../../shared/field-error';

@Component({
    selector:'app-signup',
    imports:[ReactiveFormsModule,RouterLink,FieldError],
    templateUrl:'./signup.html'
})
export class Signup{
    private readonly _auth=inject(AuthService);
    private readonly _router=inject(Router);
    readonly returnUrl=input<string>();
    protected readonly isBusy=signal(false);
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        name:['',[Validators.required,Validators.minLength(2),Validators.maxLength(60)]],
        email:['',[Validators.required,Validators.email]],
        password:['',passwordRules]
    });

    protected signup():void{
        this.myForm.markAllAsTouched();
        if(this.myForm.invalid) return;
        this.isBusy.set(true);
        this._auth.signup(this.myForm.getRawValue()).pipe(finalize(()=>this.isBusy.set(false))).subscribe({
            next:()=>this._router.navigateByUrl(this.returnUrl()??'/'),
            error:()=>undefined
        });
    }
}
