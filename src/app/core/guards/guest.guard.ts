import {inject} from '@angular/core';
import {CanActivateFn,Router} from '@angular/router';
import {AuthService} from '../services/auth.service';

// Login and signup are only for people who are not logged in
export const guestGuard:CanActivateFn=async()=>{
    const myAuth=inject(AuthService);
    const myRouter=inject(Router);
    await myAuth.load();
    return !myAuth.myUser()||myRouter.createUrlTree(['/profile']);
};
