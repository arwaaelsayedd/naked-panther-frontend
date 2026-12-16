import {Injectable,inject} from '@angular/core';
import {Observable} from 'rxjs';
import {ICategory,ICategoryDetails,ISubCategory} from '../interfaces/category.interface';
import {ApiService,silent} from './api.service';

@Injectable({providedIn:'root'})
export class CategoryService{
    private readonly _api=inject(ApiService);

    getAll(all=false):Observable<ICategory[]>{
        return this._api.get('/categories',{all:all||null});
    }

    getOne(mySlug:string):Observable<ICategoryDetails>{
        return this._api.get(`/categories/${encodeURIComponent(mySlug)}`,{},silent());
    }

    add(myBody:FormData):Observable<ICategory>{
        return this._api.post('/categories',myBody);
    }

    update(myId:string,myBody:FormData):Observable<ICategory>{
        return this._api.patch(`/categories/${myId}`,myBody);
    }

    delete(myId:string):Observable<null>{
        return this._api.delete(`/categories/${myId}`);
    }
}
