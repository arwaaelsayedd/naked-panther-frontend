import {inject} from '@angular/core';
import {CanActivateFn,Router} from '@angular/router';
import {AuthService} from '../services/auth.service';

// This only hides the pages. The real protection is in the API.
export const adminGuard:CanActivateFn=async(_myRoute,myState)=>{
    const myAuth=inject(AuthService);
    const myRouter=inject(Router);
    await myAuth.load();
    if(!myAuth.myUser()) return myRouter.createUrlTree(['/login'],{queryParams:{returnUrl:myState.url}});
    return myAuth.isAdmin()||myRouter.createUrlTree(['/']);
};
