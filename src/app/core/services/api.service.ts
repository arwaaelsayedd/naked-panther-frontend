import {Injectable,inject} from '@angular/core';
import {HttpClient,HttpContext,HttpContextToken,HttpParams} from '@angular/common/http';
import {Observable,map} from 'rxjs';
import {environment} from '../../../environments/environment';
import {IApiResponse,IParams} from '../interfaces/api.interface';

// A silent request does not show an error message by itself
export const IS_SILENT=new HttpContextToken<boolean>(()=>false);
export const silent=()=>new HttpContext().set(IS_SILENT,true);

@Injectable({providedIn:'root'})
export class ApiService{
    private readonly _http=inject(HttpClient);

    get<T>(myPath:string,myParams:IParams={},context=new HttpContext()):Observable<T>{
        return this._http.get<IApiResponse<T>>(environment.apiUrl+myPath,{params:this._clean(myParams),context}).pipe(map((res)=>res.data));
    }

    post<T>(myPath:string,myBody:unknown={},context=new HttpContext()):Observable<T>{
        return this._http.post<IApiResponse<T>>(environment.apiUrl+myPath,myBody,{context}).pipe(map((res)=>res.data));
    }

    patch<T>(myPath:string,myBody:unknown={}):Observable<T>{
        return this._http.patch<IApiResponse<T>>(environment.apiUrl+myPath,myBody).pipe(map((res)=>res.data));
    }

    put<T>(myPath:string,myBody:unknown):Observable<T>{
        return this._http.put<IApiResponse<T>>(environment.apiUrl+myPath,myBody).pipe(map((res)=>res.data));
    }

    delete<T>(myPath:string):Observable<T>{
        return this._http.delete<IApiResponse<T>>(environment.apiUrl+myPath).pipe(map((res)=>res.data));
    }

    // Leaves out empty values, so the address stays short
    private _clean(myParams:IParams):HttpParams{
        let myResult=new HttpParams();
        for(const [myKey,myValue] of Object.entries(myParams))
            if(myValue!==undefined&&myValue!==null&&myValue!=='') myResult=myResult.set(myKey,myValue);
        return myResult;
    }
}
