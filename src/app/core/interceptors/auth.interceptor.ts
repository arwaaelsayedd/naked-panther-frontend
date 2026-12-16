import {inject} from '@angular/core';
import {HttpInterceptorFn} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {AuthService} from '../services/auth.service';

// Adds the token, but only to requests that go to our own API
export const authInterceptor:HttpInterceptorFn=(req,next)=>{
    const myToken=inject(AuthService).token;
    if(!myToken||!req.url.startsWith(environment.apiUrl+'/')) return next(req);
    return next(req.clone({setHeaders:{Authorization:`Bearer ${myToken}`}}));
};
