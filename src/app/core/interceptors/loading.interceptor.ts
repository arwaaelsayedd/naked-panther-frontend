import {inject} from '@angular/core';
import {HttpInterceptorFn} from '@angular/common/http';
import {finalize} from 'rxjs';
import {LoadingService} from '../services/loading.service';

export const loadingInterceptor:HttpInterceptorFn=(req,next)=>{
    const myLoading=inject(LoadingService);
    myLoading.start();
    return next(req).pipe(finalize(()=>myLoading.stop()));
};
