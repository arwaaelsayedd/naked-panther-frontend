import {inject} from '@angular/core';
import {HttpErrorResponse,HttpInterceptorFn} from '@angular/common/http';
import {Router} from '@angular/router';
import {catchError,throwError} from 'rxjs';
import {getErrorMessage} from '../utils/error';
import {IS_SILENT} from '../services/api.service';
import {AuthService} from '../services/auth.service';
import {ToastService} from '../services/toast.service';

export const errorInterceptor:HttpInterceptorFn=(req,next)=>{
    const myAuth=inject(AuthService);
    const myToast=inject(ToastService);
    const myRouter=inject(Router);
    return next(req).pipe(catchError((myError:HttpErrorResponse)=>{
        // The token is old or the account was removed
        const isExpired=myError.status===401&&!!myAuth.myUser();
        if(isExpired){
            myAuth.logout();
            myToast.error('Please log in again');
            myRouter.navigate(['/login'],{queryParams:{returnUrl:myRouter.url}});
        }else if(!req.context.get(IS_SILENT)) myToast.error(getErrorMessage(myError));
        return throwError(()=>myError);
    }));
};
