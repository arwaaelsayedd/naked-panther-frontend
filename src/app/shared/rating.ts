import {Component,input} from '@angular/core';

@Component({
    selector:'app-rating',
    host:{class:'inline-flex gap-0.5',role:'img','[attr.aria-label]':'value()+" out of 5"'},
    template:`
        @for(myStar of [1,2,3,4,5];track myStar){
            <svg viewBox="0 0 20 20" class="size-4" [class]="myStar<=value()+0.25?'fill-rose':'fill-line'" aria-hidden="true">
                <path d="m10 1.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z"/>
            </svg>
        }`
})
export class Rating{
    readonly value=input.required<number>();
}
