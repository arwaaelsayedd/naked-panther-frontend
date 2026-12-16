import {Injectable,computed,inject,signal} from '@angular/core';
import {HttpErrorResponse} from '@angular/common/http';
import {Observable,firstValueFrom,tap} from 'rxjs';
import {IAddress,IAuthResult,IUser} from '../interfaces/user.interface';
import {ApiService,silent} from './api.service';
import {StorageService} from './storage.service';

const myTokenKey='np_token';

@Injectable({providedIn:'root'})
export class AuthService{
    private readonly _api=inject(ApiService);
    private readonly _storage=inject(StorageService);
    private readonly _myUser=signal<IUser|null>(null);
    private _myToken=this._storage.get<string>(myTokenKey);
    private _myLoad?:Promise<void>;

    readonly myUser=this._myUser.asReadonly();
    readonly isAdmin=computed(()=>this._myUser()?.role==='admin');
    // true after we know if somebody is logged in or not
    readonly isReady=signal(false);

    get token():string|null{
        return this._myToken;
    }

    // Reads the account of the saved token. It runs once, and the guards wait for it.
    load():Promise<void>{
        return this._myLoad??=this._readMe();
    }

    signup(myBody:{name:string;email:string;password:string}):Observable<IAuthResult>{
        return this._api.post<IAuthResult>('/auth/signup',myBody).pipe(tap((res)=>this._start(res)));
    }

    login(myBody:{email:string;password:string}):Observable<IAuthResult>{
        return this._api.post<IAuthResult>('/auth/login',myBody).pipe(tap((res)=>this._start(res)));
    }

    logout():void{
        this._myToken=null;
        this._storage.remove(myTokenKey);
        this._myUser.set(null);
    }

    setAddresses(addresses:IAddress[]):void{
        this._myUser.update((myUser)=>myUser&&{...myUser,addresses});
    }

    private _start({token,user}:IAuthResult):void{
        this._myToken=token;
        this._storage.set(myTokenKey,token);
        this._myUser.set(user);
    }

    private async _readMe():Promise<void>{
        try{
            if(this._myToken) this._myUser.set(await firstValueFrom(this._api.get<IUser>('/auth/me',{},silent())));
        }catch(myError){
            // Keep the token when only the connection failed
            if(myError instanceof HttpErrorResponse&&myError.status===401) this.logout();
        }finally{
            this.isReady.set(true);
        }
    }
}
