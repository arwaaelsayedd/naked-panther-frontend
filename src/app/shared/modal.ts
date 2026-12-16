import {Component,ElementRef,afterNextRender,input,output,viewChild} from '@angular/core';

// Put it inside @if. It opens when it is created, and the browser keeps the focus inside.
@Component({
    selector:'app-modal',
    template:`
        <dialog #myBox (cancel)="$event.preventDefault();closed.emit()" aria-labelledby="modal-title"
                class="max-h-[92dvh] w-[min(42rem,calc(100vw-2rem))] overflow-y-auto rounded-xl bg-pelt p-6 text-mist backdrop:bg-night/80 sm:p-8">
            <div class="mb-6 flex items-start justify-between gap-4">
                <h2 id="modal-title" class="font-display text-2xl">{{title()}}</h2>
                <button type="button" (click)="closed.emit()" aria-label="Close" class="grid size-9 shrink-0 place-items-center rounded-full hover:bg-ghost">
                    <svg viewBox="0 0 20 20" class="size-4" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16"/></svg>
                </button>
            </div>
            <ng-content/>
        </dialog>`
})
export class Modal{
    readonly title=input.required<string>();
    readonly closed=output<void>();
    private readonly _myBox=viewChild.required<ElementRef<HTMLDialogElement>>('myBox');

    constructor(){
        afterNextRender(()=>this._myBox().nativeElement.showModal());
    }
}
