import {inject} from '@angular/core';
import {CanActivateFn,Router} from '@angular/router';
import {AuthService} from '../services/auth.service';

// Only for logged in users. Others go to login and come back after it.
export const authGuard:CanActivateFn=async(_myRoute,myState)=>{
    const myAuth=inject(AuthService);
    const myRouter=inject(Router);
    await myAuth.load();
    return !!myAuth.myUser()||myRouter.createUrlTree(['/login'],{queryParams:{returnUrl:myState.url}});
};
