import {Injectable,inject} from '@angular/core';
import {Observable} from 'rxjs';
import {IFaq,IFaqForm} from '../interfaces/content.interface';
import {ApiService} from './api.service';

@Injectable({providedIn:'root'})
export class FaqService{
    private readonly _api=inject(ApiService);

    getAll():Observable<IFaq[]>{
        return this._api.get('/faqs');
    }

    add(myBody:IFaqForm):Observable<IFaq>{
        return this._api.post('/faqs',myBody);
    }

    update(myId:string,myBody:IFaqForm):Observable<IFaq>{
        return this._api.patch(`/faqs/${myId}`,myBody);
    }

    delete(myId:string):Observable<null>{
        return this._api.delete(`/faqs/${myId}`);
    }
}
