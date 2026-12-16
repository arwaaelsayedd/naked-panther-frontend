import {Component,computed,input,signal} from '@angular/core';
import {ISalesPeriod} from '../core/interfaces/dashboard.interface';
import {showDay} from '../core/utils/day';
import {MoneyPipe} from './money.pipe';

const myWidth=900;
const myHeight=260;
const myTop=12;

// Finds a clean top number for the axis. Example: 4,310 => 5,000
const getTop=(myMax:number):number=>{
    if(myMax<=0) return 100;
    const myPower=10**Math.floor(Math.log10(myMax));
    return [1,2,2.5,5,10].map((myStep)=>myStep*myPower).find((myStep)=>myStep>=myMax)??myMax;
};

@Component({
    selector:'app-sales-chart',
    imports:[MoneyPipe],
    host:{class:'block'},
    templateUrl:'./sales-chart.html'
})
export class SalesChart{
    readonly current=input.required<ISalesPeriod>();
    readonly previous=input.required<ISalesPeriod|null>();
    protected readonly isTable=signal(false);
    // The number of the day under the pointer
    protected readonly myHover=signal<number|null>(null);
    protected readonly myBox=`0 0 ${myWidth} ${myHeight}`;
    protected readonly myBottom=myHeight;

    protected readonly myTopValue=computed(()=>getTop(Math.max(...[this.current(),this.previous()].flatMap((myPeriod)=>myPeriod?.salesByDay.map((myDay)=>myDay.total)??[]))));
    protected readonly myLines=computed(()=>[1,.5,0].map((myPart)=>({y:this._getY(this.myTopValue()*myPart),text:(this.myTopValue()*myPart).toLocaleString('en-US')})));
    protected readonly myNowPath=computed(()=>this._makePath(this.current()));
    protected readonly myBeforePath=computed(()=>{
        const myPrevious=this.previous();
        return myPrevious?this._makePath(myPrevious):'';
    });
    protected readonly myNames=computed(()=>({now:this._nameOf(this.current()),before:this.previous()?this._nameOf(this.previous()!):''}));
    protected readonly myRows=computed(()=>this.current().salesByDay.map((myDay,i)=>{
        const myOld=this.previous()?.salesByDay[i];
        return {
            day:showDay(myDay.day),total:myDay.total,orders:myDay.orders,
            oldDay:myOld?showDay(myOld.day):'',oldTotal:myOld?.total??0,
            x:this._getX(i),y:this._getY(myDay.total),oldY:myOld?this._getY(myOld.total):0
        };
    }));
    protected readonly myPoint=computed(()=>{
        const i=this.myHover();
        return i===null?null:this.myRows()[i]??null;
    });
    // First, middle and last day, so the names never touch
    protected readonly myDayNames=computed(()=>{
        const myRows=this.myRows();
        const myIndexes=[...new Set([0,Math.floor((myRows.length-1)/2),myRows.length-1])];
        return myIndexes.map((i)=>myRows[i].day);
    });

    protected move(myEvent:PointerEvent):void{
        const {left,width}=(myEvent.currentTarget as Element).getBoundingClientRect();
        const myLast=this.current().salesByDay.length-1;
        this.myHover.set(Math.min(myLast,Math.max(0,Math.round((myEvent.clientX-left)/width*myLast))));
    }

    // Left and right arrows do the same as the pointer
    protected step(myEvent:Event,myChange:number):void{
        myEvent.preventDefault();
        const myLast=this.current().salesByDay.length-1;
        this.myHover.update((i)=>Math.min(myLast,Math.max(0,(i??(myChange>0?-1:myLast+1))+myChange)));
    }

    protected getPercent(myValue:number,myAll:'x'|'y'):number{
        return myValue/(myAll==='x'?myWidth:myHeight)*100;
    }

    private _getX(i:number):number{
        const myLast=this.current().salesByDay.length-1;
        return myLast?i/myLast*myWidth:myWidth/2;
    }

    private _getY(myTotal:number):number{
        return myHeight-myTotal/this.myTopValue()*(myHeight-myTop);
    }

    private _makePath(myPeriod:ISalesPeriod):string{
        const myPoints=myPeriod.salesByDay.map((myDay,i)=>`${this._getX(i).toFixed(1)} ${this._getY(myDay.total).toFixed(1)}`);
        // One day is only a dot
        return myPoints.length>1?`M${myPoints.join('L')}`:`M${myPoints[0]}h0`;
    }

    private _nameOf({from,to}:ISalesPeriod):string{
        return from===to?showDay(from):`${showDay(from)} to ${showDay(to)}`;
    }
}
