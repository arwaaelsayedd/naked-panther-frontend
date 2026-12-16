import {Component,inject,input,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {takeUntilDestroyed,toObservable} from '@angular/core/rxjs-interop';
import {Title} from '@angular/platform-browser';
import {catchError,of,switchMap} from 'rxjs';
import {IStaticPage} from '../../core/interfaces/content.interface';
import {ContentService} from '../../core/services/content.service';
import {TextBlocks} from '../../shared/text-blocks';
import {NotFound} from '../not-found/not-found';

@Component({
    selector:'app-static-page',
    imports:[DatePipe,TextBlocks,NotFound],
    template:`
        @if(myPage()===null){<app-not-found/>}
        @if(myPage();as myItem){
            <article class="wrap pt-10 sm:pt-14">
                <h1 class="title">{{myItem.title}}</h1>
                <p class="mt-3 text-ash">Last changed on {{myItem.updatedAt|date:'d MMMM y'}}</p>
                <app-text-blocks [text]="myItem.content" class="mt-10"/>
            </article>
        }`
})
export class StaticPage{
    private readonly _content=inject(ContentService);
    private readonly _title=inject(Title);
    readonly slug=input.required<string>();
    // undefined = loading, null = not found
    protected readonly myPage=signal<IStaticPage|null|undefined>(undefined);

    constructor(){
        toObservable(this.slug).pipe(
            switchMap((mySlug)=>this._content.getPage(mySlug).pipe(catchError(()=>of(null)))),
            takeUntilDestroyed()
        ).subscribe((myPage)=>{
            this.myPage.set(myPage);
            if(myPage) this._title.setTitle(`${myPage.title} | Naked Panther`);
        });
    }
}
