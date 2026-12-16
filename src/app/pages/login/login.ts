import {Component,inject,input,signal} from '@angular/core';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {Router,RouterLink} from '@angular/router';
import {finalize} from 'rxjs';
import {AuthService} from '../../core/services/auth.service';
import {FieldError} from '../../shared/field-error';

@Component({
    selector:'app-login',
    imports:[ReactiveFormsModule,RouterLink,FieldError],
    templateUrl:'./login.html'
})
export class Login{
    private readonly _auth=inject(AuthService);
    private readonly _router=inject(Router);
    readonly returnUrl=input<string>();
    protected readonly isBusy=signal(false);
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        email:['',[Validators.required,Validators.email]],
        password:['',Validators.required]
    });

    protected login():void{
        this.myForm.markAllAsTouched();
        if(this.myForm.invalid) return;
        this.isBusy.set(true);
        this._auth.login(this.myForm.getRawValue()).pipe(finalize(()=>this.isBusy.set(false))).subscribe({
            next:()=>this._router.navigateByUrl(this.returnUrl()??(this._auth.isAdmin()?'/admin':'/')),
            error:()=>undefined
        });
    }
}
