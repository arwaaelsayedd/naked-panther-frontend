import {Component,effect,inject,input,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {Router} from '@angular/router';
import {IPage} from '../../core/interfaces/api.interface';
import {IMessage} from '../../core/interfaces/message.interface';
import {ConfirmService} from '../../core/services/confirm.service';
import {DashboardService} from '../../core/services/dashboard.service';
import {MessageService} from '../../core/services/message.service';
import {ToastService} from '../../core/services/toast.service';
import {Modal} from '../../shared/modal';
import {Pagination} from '../../shared/pagination';

@Component({
    selector:'app-admin-messages',
    imports:[DatePipe,Modal,Pagination],
    templateUrl:'./messages.html'
})
export class AdminMessages{
    private readonly _messages=inject(MessageService);
    private readonly _confirm=inject(ConfirmService);
    private readonly _dashboard=inject(DashboardService);
    private readonly _toast=inject(ToastService);
    private readonly _router=inject(Router);
    readonly seen=input<string>();
    protected readonly myPage=signal<IPage<IMessage>|null>(null);
    protected readonly myOpen=signal<IMessage|null>(null);

    constructor(){
        effect(()=>this._load(1,this.seen()));
    }

    protected goTo(myPage:number):void{
        this._load(myPage,this.seen());
    }

    protected showTab(seen:string|null):void{
        this._router.navigate([],{queryParams:{seen}});
    }

    // Opening a message marks it as read
    protected open(myMessage:IMessage):void{
        this.myOpen.set(myMessage);
        if(!myMessage.isSeen) this._setSeen(myMessage,true);
    }

    protected markUnread(myMessage:IMessage):void{
        this.myOpen.set(null);
        this._setSeen(myMessage,false);
    }

    protected async delete(myMessage:IMessage):Promise<void>{
        this.myOpen.set(null);
        if(!await this._confirm.ask('Delete this message?',`It is from ${myMessage.name}.`,'Delete message')) return;
        this._messages.delete(myMessage._id).subscribe({
            next:()=>{
                this._toast.success('Message deleted');
                this._dashboard.refresh();
                this.goTo(this.myPage()?.page??1);
            },
            error:()=>undefined
        });
    }

    private _setSeen(myMessage:IMessage,isSeen:boolean):void{
        this._messages.setSeen(myMessage._id,isSeen).subscribe({
            next:(myNew)=>{
                this.myPage.update((myPage)=>myPage&&{...myPage,items:myPage.items.map((myItem)=>myItem._id===myNew._id?myNew:myItem)});
                this._dashboard.refresh();
            },
            error:()=>undefined
        });
    }

    private _load(page:number,isSeen?:string):void{
        this._messages.getAll({page,isSeen}).subscribe({next:(myPage)=>this.myPage.set(myPage),error:()=>undefined});
    }
}
