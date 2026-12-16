import {Component,inject} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {AuthService} from './core/services/auth.service';
import {LoadingService} from './core/services/loading.service';
import {StorageService} from './core/services/storage.service';
import {ConfirmBox} from './shared/confirm-box';
import {Toasts} from './shared/toasts';

@Component({
    selector:'app-root',
    imports:[RouterOutlet,Toasts,ConfirmBox],
    template:`
        <a href="#main" class="sr-only z-50 rounded-full bg-mist px-5 py-2 text-night focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
        @if(_loading.isLoading()){<div class="load-bar" aria-hidden="true"></div>}
        <router-outlet/>
        <app-toasts/>
        <app-confirm-box/>`,
    styles:`
        .load-bar{position:fixed;inset:0 0 auto;height:3px;z-index:60;background:var(--color-rose);transform-origin:left;animation:load 1.2s .25s ease-in-out infinite both;}
        @keyframes load{from{transform:translateX(-100%)}to{transform:translateX(100%)}}`
})
export class App{
    protected readonly _loading=inject(LoadingService);

    constructor(){
        // The server never knows who is logged in, so this runs only in the browser
        if(inject(StorageService).isBrowser) inject(AuthService).load();
    }
}
