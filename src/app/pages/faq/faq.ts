import {Component,inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {RouterLink} from '@angular/router';
import {catchError,of} from 'rxjs';
import {IFaq} from '../../core/interfaces/content.interface';
import {FaqService} from '../../core/services/faq.service';

@Component({
    selector:'app-faq',
    imports:[RouterLink],
    template:`
        <div class="wrap pt-10 sm:pt-14">
            <h1 class="title">Questions people ask</h1>
            <div class="mt-12 max-w-3xl border-t border-ghost">
                @for(myFaq of myFaqs();track myFaq._id){
                    <details class="group border-b border-ghost">
                        <summary class="flex list-none items-center justify-between gap-6 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
                            {{myFaq.question}}
                            <svg viewBox="0 0 20 20" class="size-4 shrink-0 transition-transform group-open:rotate-45" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 3v14M3 10h14"/></svg>
                        </summary>
                        <p class="max-w-[65ch] pb-6 leading-relaxed whitespace-pre-line text-ash">{{myFaq.answer}}</p>
                    </details>
                }@empty{
                    @if(myFaqs()){<p class="py-6 text-ash">There are no questions here yet.</p>}
                }
            </div>
            <p class="mt-10 text-ash">Did not find your answer? <a routerLink="/contact" class="btn-text">Send us a message</a></p>
        </div>`
})
export class Faq{
    protected readonly myFaqs=toSignal(inject(FaqService).getAll().pipe(catchError(()=>of<IFaq[]>([]))));
}
