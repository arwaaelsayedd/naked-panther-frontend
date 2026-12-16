import {Injectable,inject} from '@angular/core';
import {Observable,tap} from 'rxjs';
import {IPage,IParams} from '../interfaces/api.interface';
import {IAddress,IAddressForm,IRole,IUser} from '../interfaces/user.interface';
import {ApiService} from './api.service';
import {AuthService} from './auth.service';

const myPath='/users/me/addresses';

@Injectable({providedIn:'root'})
export class UserService{
    private readonly _api=inject(ApiService);
    private readonly _auth=inject(AuthService);

    addAddress(myBody:Partial<IAddressForm>):Observable<IAddress[]>{
        return this._save(this._api.post<IAddress[]>(myPath,myBody));
    }

    updateAddress(myId:string,myBody:Partial<IAddressForm>):Observable<IAddress[]>{
        return this._save(this._api.patch<IAddress[]>(`${myPath}/${myId}`,myBody));
    }

    setDefaultAddress(myId:string):Observable<IAddress[]>{
        return this._save(this._api.patch<IAddress[]>(`${myPath}/${myId}/default`));
    }

    deleteAddress(myId:string):Observable<IAddress[]>{
        return this._save(this._api.delete<IAddress[]>(`${myPath}/${myId}`));
    }

    getAll(myQuery:IParams):Observable<IPage<IUser>>{
        return this._api.get('/users',myQuery);
    }

    add(myBody:{name:string;email:string;password:string;role:IRole}):Observable<IUser>{
        return this._api.post('/users',myBody);
    }

    delete(myId:string):Observable<null>{
        return this._api.delete(`/users/${myId}`);
    }

    private _save(myRequest:Observable<IAddress[]>):Observable<IAddress[]>{
        return myRequest.pipe(tap((myAddresses)=>this._auth.setAddresses(myAddresses)));
    }
}
