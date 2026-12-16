import {Component,computed,effect,input,signal} from '@angular/core';
import {AbstractControl} from '@angular/forms';

// Shows one clear message under a field, after the user touched it
@Component({
    selector:'app-field-error',
    host:{class:'block'},
    template:`@if(myMessage();as myText){<p class="mt-1.5 text-sm text-bad" role="alert">{{myText}}</p>}`
})
export class FieldError{
    readonly control=input.required<AbstractControl>();
    readonly name=input.required<string>();
    // Used when the field has a special format
    readonly hint=input('');
    private readonly _myChange=signal(0);

    protected readonly myMessage=computed(()=>{
        this._myChange();
        const {errors,touched}=this.control();
        if(!errors||!touched) return '';
        if(errors['required']) return `${this.name()} is required`;
        if(errors['email']) return 'Write an email like name@example.com';
        if(errors['minlength']) return `${this.name()} needs at least ${errors['minlength'].requiredLength} letters`;
        if(errors['maxlength']) return `${this.name()} can have ${errors['maxlength'].requiredLength} letters at most`;
        if(errors['min']) return `${this.name()} must be ${errors['min'].min} or more`;
        return this.hint()||`${this.name()} is not valid`;
    });

    constructor(){
        effect((onCleanup)=>{
            const myEvents=this.control().events.subscribe(()=>this._myChange.update((myCount)=>myCount+1));
            onCleanup(()=>myEvents.unsubscribe());
        });
    }
}
