import {Component,OnInit,inject,input,output,signal} from '@angular/core';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {finalize} from 'rxjs';
import {IAddress} from '../core/interfaces/user.interface';
import {UserService} from '../core/services/user.service';
import {phoneRule} from '../core/utils/validators';
import {FieldError} from './field-error';

// Adds a new address, or edits the one in [address]
@Component({
    selector:'app-address-form',
    imports:[ReactiveFormsModule,FieldError],
    template:`
        <form [formGroup]="myForm" (ngSubmit)="save()" class="grid gap-4 sm:grid-cols-2">
            <div>
                <label class="label" for="address-label">Name of this address</label>
                <input id="address-label" class="field" formControlName="label" placeholder="Home">
                <app-field-error [control]="myForm.controls.label" name="Name"/>
            </div>
            <div>
                <label class="label" for="address-phone">Phone</label>
                <input id="address-phone" type="tel" class="field" formControlName="phone" autocomplete="tel">
                <app-field-error [control]="myForm.controls.phone" name="Phone" hint="Use 8 to 15 numbers, with no spaces"/>
            </div>
            <div>
                <label class="label" for="address-city">City</label>
                <input id="address-city" class="field" formControlName="city" autocomplete="address-level2">
                <app-field-error [control]="myForm.controls.city" name="City"/>
            </div>
            <div>
                <label class="label" for="address-street">Street</label>
                <input id="address-street" class="field" formControlName="street" autocomplete="address-line1">
                <app-field-error [control]="myForm.controls.street" name="Street"/>
            </div>
            <div>
                <label class="label" for="address-building">Building and flat</label>
                <input id="address-building" class="field" formControlName="building" autocomplete="address-line2">
                <app-field-error [control]="myForm.controls.building" name="Building"/>
            </div>
            <div>
                <label class="label" for="address-notes">Notes for the driver (optional)</label>
                <input id="address-notes" class="field" formControlName="notes">
                <app-field-error [control]="myForm.controls.notes" name="Notes"/>
            </div>
            <div class="flex flex-wrap gap-3 sm:col-span-2">
                <button class="btn" [disabled]="isBusy()">Save address</button>
                @if(canCancel()){<button type="button" class="btn-line" (click)="cancelled.emit()">Cancel</button>}
            </div>
        </form>`
})
export class AddressForm implements OnInit{
    private readonly _users=inject(UserService);
    readonly address=input<IAddress|null>(null);
    readonly canCancel=input(true);
    readonly saved=output<IAddress[]>();
    readonly cancelled=output<void>();
    protected readonly isBusy=signal(false);
    protected readonly myForm=inject(NonNullableFormBuilder).group({
        label:['Home',[Validators.required,Validators.maxLength(30)]],
        phone:['',[Validators.required,phoneRule]],
        city:['',[Validators.required,Validators.minLength(2),Validators.maxLength(60)]],
        street:['',[Validators.required,Validators.minLength(2),Validators.maxLength(120)]],
        building:['',[Validators.required,Validators.maxLength(60)]],
        notes:['',Validators.maxLength(200)]
    });

    ngOnInit():void{
        this.myForm.patchValue(this.address()??{});
    }

    protected save():void{
        this.myForm.markAllAsTouched();
        if(this.myForm.invalid) return;
        const myAddress=this.address();
        const myBody=this.myForm.getRawValue();
        this.isBusy.set(true);
        (myAddress?this._users.updateAddress(myAddress._id,myBody):this._users.addAddress(myBody))
            .pipe(finalize(()=>this.isBusy.set(false)))
            .subscribe({next:(myAddresses)=>this.saved.emit(myAddresses),error:()=>undefined});
    }
}
