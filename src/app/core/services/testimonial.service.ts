import {Injectable,inject} from '@angular/core';
import {Observable} from 'rxjs';
import {IPage,IParams} from '../interfaces/api.interface';
import {IReview,ITestimonial} from '../interfaces/testimonial.interface';
import {ApiService,silent} from './api.service';

@Injectable({providedIn:'root'})
export class TestimonialService{
    private readonly _api=inject(ApiService);

    getForProduct(myProductId:string,page=1):Observable<IPage<IReview>>{
        return this._api.get(`/testimonials/product/${myProductId}`,{page},silent());
    }

    send(myBody:{product:string;rank:number;message:string}):Observable<ITestimonial>{
        return this._api.post('/testimonials',myBody);
    }

    getAll(myQuery:IParams):Observable<IPage<ITestimonial>>{
        return this._api.get('/testimonials',myQuery);
    }

    setStatus(myId:string,status:'accepted'|'rejected'):Observable<ITestimonial>{
        return this._api.patch(`/testimonials/${myId}/status`,{status});
    }

    delete(myId:string):Observable<null>{
        return this._api.delete(`/testimonials/${myId}`);
    }
}
