import {Component,RESPONSE_INIT,inject} from '@angular/core';
import {RouterLink} from '@angular/router';

@Component({
    selector:'app-not-found',
    imports:[RouterLink],
    template:`
        <section class="spots grid min-h-[70dvh] place-items-center px-5 text-center">
            <div>
                <h1 class="font-display text-5xl sm:text-7xl">This one got away</h1>
                <p class="mt-5 text-lg text-ash">The page does not exist, or the product is no longer sold.</p>
                <a routerLink="/products" class="btn mt-8">Shop all clothes</a>
            </div>
        </section>`
})
export class NotFound{
    constructor(){
        // On the server, also send the 404 code
        const myResponse=inject(RESPONSE_INIT,{optional:true});
        if(myResponse) myResponse.status=404;
    }
}
