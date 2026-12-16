import {Injectable,signal} from '@angular/core';

export interface IConfirm{
    title:string;
    text:string;
    action:string;
    answer:(isYes:boolean)=>void;
}

@Injectable({providedIn:'root'})
export class ConfirmService{
    readonly myQuestion=signal<IConfirm|null>(null);

    ask(title:string,text:string,action:string):Promise<boolean>{
        this.myQuestion()?.answer(false);
        return new Promise((resolve)=>this.myQuestion.set({
            title,text,action,
            answer:(isYes)=>{
                this.myQuestion.set(null);
                resolve(isYes);
            }
        }));
    }
}
