import {Component,computed,input} from '@angular/core';
import {IOrderStatus,myOrderStatuses} from '../core/interfaces/order.interface';

const myDots:Record<IOrderStatus,string>={
    pending:'bg-warn',preparing:'bg-before',shipped:'bg-before',delivered:'bg-good',
    rejected:'bg-bad',cancelled_by_admin:'bg-bad',cancelled_by_user:'bg-bad',refund:'bg-ash'
};

@Component({
    selector:'app-order-badge',
    template:`<span class="badge"><span class="size-2 rounded-full" [class]="myDot()"></span>{{myLabel()}}</span>`
})
export class OrderBadge{
    readonly status=input.required<IOrderStatus>();
    protected readonly myDot=computed(()=>myDots[this.status()]);
    protected readonly myLabel=computed(()=>myOrderStatuses.find((myItem)=>myItem.value===this.status())?.label??this.status());
}
