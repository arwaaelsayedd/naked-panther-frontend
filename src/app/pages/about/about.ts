import {Component,inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {RouterLink} from '@angular/router';
import {catchError,of} from 'rxjs';
import {ContentService} from '../../core/services/content.service';
import {TextBlocks} from '../../shared/text-blocks';

@Component({
    selector:'app-about',
    imports:[RouterLink,TextBlocks],
    template:`
        @if(myAbout();as myItem){
            <section class="spots"><div class="wrap py-28 sm:py-40"><h1 class="max-w-[14ch] font-display text-5xl leading-none sm:text-8xl">{{myItem.title}}</h1></div></section>
            <div class="wrap grid gap-14 pt-16 lg:grid-cols-[1fr_20rem]">
                <div>
                    <app-text-blocks [text]="myItem.description"/>
                    <a routerLink="/products" class="btn mt-10">Shop all clothes</a>
                </div>
                @if(myItem.stats.length){
                    <dl class="space-y-7">
                        @for(myStat of myItem.stats;track $index){
                            <div class="flex flex-col-reverse"><dt class="text-ash">{{myStat.label}}</dt><dd class="font-display text-5xl">{{myStat.value}}</dd></div>
                        }
                    </dl>
                }
            </div>
        }`
})
export class About{
    protected readonly myAbout=toSignal(inject(ContentService).getAbout().pipe(catchError(()=>of(null))));
}
