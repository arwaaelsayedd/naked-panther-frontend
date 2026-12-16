import {Injectable,inject} from '@angular/core';
import {Observable} from 'rxjs';
import {ISubCategory} from '../interfaces/category.interface';
import {ApiService} from './api.service';

@Injectable({providedIn:'root'})
export class SubCategoryService{
    private readonly _api=inject(ApiService);

    getAll(all=false):Observable<ISubCategory[]>{
        return this._api.get('/subcategories',{all:all||null});
    }

    add(myBody:FormData):Observable<ISubCategory>{
        return this._api.post('/subcategories',myBody);
    }

    update(myId:string,myBody:FormData):Observable<ISubCategory>{
        return this._api.patch(`/subcategories/${myId}`,myBody);
    }

    delete(myId:string):Observable<null>{
        return this._api.delete(`/subcategories/${myId}`);
    }
}
