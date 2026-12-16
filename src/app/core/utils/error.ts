import {HttpErrorResponse} from '@angular/common/http';
import {IApiError} from '../interfaces/api.interface';

export const getErrorMessage=(myError:HttpErrorResponse):string=>{
    if(myError.status===0) return 'We can not reach the store. Check your connection and try again';
    const myBody=myError.error as IApiError|null;
    // For a validation error, the first detail says more than the general message
    const myDetail=myBody?.details;
    if(Array.isArray(myDetail)&&myDetail.length) return myDetail[0].message;
    return myBody?.message??'Something went wrong. Please try again';
};
