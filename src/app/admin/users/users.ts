import {Component,inject,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {finalize} from 'rxjs';
import {IPage} from '../../core/interfaces/api.interface';
import {IRole,IUser} from '../../core/interfaces/user.interface';
import {AuthService} from '../../core/services/auth.service';
import {ConfirmService} from '../../core/services/confirm.service';
import {ToastService} from '../../core/services/toast.service';
import {UserService} from '../../core/services/user.service';
import {passwordRules} from '../../core/utils/validators';
import {FieldError} from '../../shared/field-error';
import {Modal} from '../../shared/modal';
import {Pagination} from '../../shared/pagination';

@Component({
    selector:'app-admin-users',
    imports:[DatePipe,ReactiveFormsModule,FieldError,Modal,Pagination],
    templateUrl:'./users.html'
})
export class AdminUsers{
    private readonly _users=inject(UserService);
    private readonly _confirm=inject(ConfirmService);
    private readonly _toast=inject(ToastService);
    protected readonly _auth=inject(AuthService);
    protected readonly myPage=signal<IPage<IUser>|null>(null);
    protected readonly mySearch=signal('');
    protected readonly isOpen=signal(false);
    protected readonly isBusy=signal(false);
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        name:['',[Validators.required,Validators.minLength(2),Validators.maxLength(60)]],
        email:['',[Validators.required,Validators.email]],
        password:['',passwordRules],
        role:['user' as IRole]
    });

    constructor(){
        this.load();
    }

    protected load(page=1):void{
        this._users.getAll({page,search:this.mySearch()}).subscribe({next:(myPage)=>this.myPage.set(myPage),error:()=>undefined});
    }

    protected open():void{
        this.myForm.reset();
        this.isOpen.set(true);
    }

    protected save():void{
        this.myForm.markAllAsTouched();
        if(this.myForm.invalid) return;
        this.isBusy.set(true);
        this._users.add(this.myForm.getRawValue()).pipe(finalize(()=>this.isBusy.set(false))).subscribe({
            next:()=>{
                this._toast.success('User added');
                this.isOpen.set(false);
                this.load();
            },
            error:()=>undefined
        });
    }

    protected async delete(myUser:IUser):Promise<void>{
        if(!await this._confirm.ask(`Delete ${myUser.name}?`,'This person can not log in any more. Old orders stay.','Delete user')) return;
        this._users.delete(myUser._id).subscribe({
            next:()=>{
                this._toast.success('User deleted');
                this.load(this.myPage()?.page);
            },
            error:()=>undefined
        });
    }
}
