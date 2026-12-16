import {Component,computed,inject,signal} from '@angular/core';
import {ISalesReport} from '../../core/interfaces/dashboard.interface';
import {DashboardService} from '../../core/services/dashboard.service';
import {addDays,toDay} from '../../core/utils/day';
import {MoneyPipe} from '../../shared/money.pipe';
import {SalesChart} from '../../shared/sales-chart';

@Component({
    selector:'app-admin-sales',
    imports:[MoneyPipe,SalesChart],
    templateUrl:'./sales.html'
})
export class AdminSales{
    private readonly _dashboard=inject(DashboardService);
    protected readonly myToday=toDay(new Date());
    protected readonly myRanges=[{days:7,label:'7 days'},{days:30,label:'30 days'},{days:90,label:'90 days'}];
    protected readonly myFrom=signal(addDays(this.myToday,-29));
    protected readonly myTo=signal(this.myToday);
    protected readonly isCompare=signal(true);
    protected readonly isLoading=signal(false);
    protected readonly myReport=signal<ISalesReport|null>(null);
    protected readonly myDays=computed(()=>this.myTo()===this.myToday?Math.round((Date.parse(this.myTo())-Date.parse(this.myFrom()))/86400000)+1:0);
    protected readonly myTiles=computed(()=>{
        const myReport=this.myReport();
        if(!myReport) return [];
        const {current,previous,change}=myReport;
        return [
            {label:'Total sales',value:current.totalSales,old:previous?.totalSales,change:change?.totalSales,isMoney:true},
            {label:'Orders',value:current.ordersCount,old:previous?.ordersCount,change:change?.ordersCount,isMoney:false},
            {label:'Pieces sold',value:current.itemsSold,old:previous?.itemsSold,change:change?.itemsSold,isMoney:false}
        ];
    });
    protected readonly myBest=computed(()=>{
        const myList=this.myReport()?.current.topProducts??[];
        return myList.map((myItem)=>({...myItem,width:myItem.qty/myList[0].qty*100}));
    });

    constructor(){
        this.load();
    }

    protected setRange(myDays:number):void{
        this.myFrom.set(addDays(this.myToday,1-myDays));
        this.myTo.set(this.myToday);
        this.load();
    }

    protected setDay(myName:'from'|'to',myValue:string):void{
        if(!myValue) return;
        (myName==='from'?this.myFrom:this.myTo).set(myValue);
        // Keep the days in the right order
        if(this.myFrom()>this.myTo()) (myName==='from'?this.myTo:this.myFrom).set(myValue);
        this.load();
    }

    protected toggleCompare():void{
        this.isCompare.update((isOn)=>!isOn);
        this.load();
    }

    protected load():void{
        this.isLoading.set(true);
        const myFrom=this.myFrom(),myTo=this.myTo(),isCompare=this.isCompare();
        this._dashboard.getSales(myFrom,myTo,isCompare).subscribe({
            next:(myReport)=>{
                // A slow old answer must not replace a newer one
                if(myFrom!==this.myFrom()||myTo!==this.myTo()||isCompare!==this.isCompare()) return;
                this.myReport.set(myReport);
                this.isLoading.set(false);
            },
            error:()=>this.isLoading.set(false)
        });
    }
}
