import {Injectable,PLATFORM_ID,inject} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';

// Local storage does not exist on the server, and some browsers block it.
@Injectable({providedIn:'root'})
export class StorageService{
    readonly isBrowser=isPlatformBrowser(inject(PLATFORM_ID));

    get<T>(myKey:string):T|null{
        if(!this.isBrowser) return null;
        try{
            return JSON.parse(localStorage.getItem(myKey)??'null') as T|null;
        }catch{
            return null;
        }
    }

    set(myKey:string,myValue:unknown):void{
        if(!this.isBrowser) return;
        try{
            localStorage.setItem(myKey,JSON.stringify(myValue));
        }catch{
            // Storage is full or blocked. The app still works until the page is closed.
        }
    }

    remove(myKey:string):void{
        if(!this.isBrowser) return;
        try{
            localStorage.removeItem(myKey);
        }catch{
            // Nothing to remove
        }
    }
}
