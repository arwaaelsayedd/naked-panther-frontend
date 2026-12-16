import {Injectable,inject} from '@angular/core';
import {Observable} from 'rxjs';
import {IPage} from '../interfaces/api.interface';
import {IProduct,IProductDetails,IProductQuery} from '../interfaces/product.interface';
import {ApiService,silent} from './api.service';

@Injectable({providedIn:'root'})
export class ProductService{
    private readonly _api=inject(ApiService);

    getAll(myQuery:IProductQuery):Observable<IPage<IProduct>>{
        return this._api.get('/products',myQuery);
    }

    getOne(mySlug:string):Observable<IProductDetails>{
        return this._api.get(`/products/${encodeURIComponent(mySlug)}`,{},silent());
    }

    getRelated(mySlug:string):Observable<IProduct[]>{
        return this._api.get(`/products/${encodeURIComponent(mySlug)}/related`,{},silent());
    }

    add(myBody:FormData):Observable<IProduct>{
        return this._api.post('/products',myBody);
    }

    update(myId:string,myBody:FormData):Observable<IProduct>{
        return this._api.patch(`/products/${myId}`,myBody);
    }

    delete(myId:string):Observable<null>{
        return this._api.delete(`/products/${myId}`);
    }
}
