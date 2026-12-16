import {Component,inject} from '@angular/core';
import {ToastService} from '../core/services/toast.service';

@Component({
    selector:'app-toasts',
    template:`
        <div class="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end" aria-live="polite">
            @for(myToast of _toast.myToasts();track myToast.id){
                <div class="pointer-events-auto flex max-w-md items-center gap-4 rounded-lg py-3 pr-3 pl-5 font-medium text-night shadow-xl shadow-black/40"
                     [class]="myToast.isError?'bg-bad':'bg-mist'">
                    <p>{{myToast.text}}</p>
                    <button type="button" (click)="_toast.close(myToast.id)" aria-label="Close message" class="grid size-8 shrink-0 place-items-center rounded-full hover:bg-night/10">
                        <svg viewBox="0 0 20 20" class="size-4" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16"/></svg>
                    </button>
                </div>
            }
        </div>`
})
export class Toasts{
    protected readonly _toast=inject(ToastService);
}
