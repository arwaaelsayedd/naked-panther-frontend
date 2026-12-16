import {Pipe,PipeTransform} from '@angular/core';
import {environment} from '../../environments/environment';

export const showMoney=(myValue:number):string=>
    `${myValue.toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(myValue)?0:2,maximumFractionDigits:2})} ${environment.currency}`;

@Pipe({name:'money'})
export class MoneyPipe implements PipeTransform{
    transform(myValue:number):string{
        return showMoney(myValue);
    }
}
