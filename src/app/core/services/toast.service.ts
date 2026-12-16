import {Injectable,inject,signal} from '@angular/core';
import {StorageService} from './storage.service';

export interface IToast{
    id:number;
    text:string;
    isError:boolean;
}

@Injectable({providedIn:'root'})
export class ToastService{
    private readonly _isBrowser=inject(StorageService).isBrowser;
    private readonly _myToasts=signal<IToast[]>([]);
    private _lastId=0;
    readonly myToasts=this._myToasts.asReadonly();

    success(text:string):void{
        this._show(text,false);
    }

    error(text:string):void{
        this._show(text,true);
    }

    close(id:number):void{
        this._myToasts.update((myList)=>myList.filter((myToast)=>myToast.id!==id));
    }

    private _show(text:string,isError:boolean):void{
        if(!this._isBrowser||this._myToasts().some((myToast)=>myToast.text===text)) return;
        const id=++this._lastId;
        this._myToasts.update((myList)=>[...myList.slice(-2),{id,text,isError}]);
        setTimeout(()=>this.close(id),isError?7000:4000);
    }
}
