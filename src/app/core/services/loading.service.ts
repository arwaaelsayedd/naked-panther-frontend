import {Injectable,computed,signal} from '@angular/core';

@Injectable({providedIn:'root'})
export class LoadingService{
    private readonly _myCount=signal(0);
    readonly isLoading=computed(()=>this._myCount()>0);

    start():void{
        this._myCount.update((myCount)=>myCount+1);
    }

    stop():void{
        this._myCount.update((myCount)=>Math.max(0,myCount-1));
    }
}
