import {Component,effect,inject,input,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {Router,RouterLink} from '@angular/router';
import {IPage} from '../../core/interfaces/api.interface';
import {ITestimonial} from '../../core/interfaces/testimonial.interface';
import {ConfirmService} from '../../core/services/confirm.service';
import {DashboardService} from '../../core/services/dashboard.service';
import {TestimonialService} from '../../core/services/testimonial.service';
import {ToastService} from '../../core/services/toast.service';
import {Pagination} from '../../shared/pagination';
import {Rating} from '../../shared/rating';

@Component({
    selector:'app-admin-reviews',
    imports:[DatePipe,RouterLink,Pagination,Rating],
    templateUrl:'./reviews.html'
})
export class AdminReviews{
    private readonly _testimonials=inject(TestimonialService);
    private readonly _confirm=inject(ConfirmService);
    private readonly _dashboard=inject(DashboardService);
    private readonly _toast=inject(ToastService);
    private readonly _router=inject(Router);
    readonly status=input<string>();
    protected readonly myTabs=[{value:null,label:'All'},{value:'pending',label:'To check'},{value:'accepted',label:'Accepted'},{value:'rejected',label:'Rejected'}];
    protected readonly myNames={pending:'To check',accepted:'Accepted',rejected:'Rejected'};
    protected readonly myDots={pending:'bg-warn',accepted:'bg-good',rejected:'bg-bad'};
    protected readonly myPage=signal<IPage<ITestimonial>|null>(null);

    constructor(){
        effect(()=>this._load(1,this.status()));
    }

    protected goTo(myPage:number):void{
        this._load(myPage,this.status());
    }

    protected showTab(status:string|null):void{
        this._router.navigate([],{queryParams:{status}});
    }

    protected setStatus(myItem:ITestimonial,myStatus:'accepted'|'rejected'):void{
        this._testimonials.setStatus(myItem._id,myStatus).subscribe({next:()=>this._done(`Review ${myStatus}`),error:()=>undefined});
    }

    protected async delete(myItem:ITestimonial):Promise<void>{
        if(!await this._confirm.ask('Delete this review?','It will leave the product page.','Delete review')) return;
        this._testimonials.delete(myItem._id).subscribe({next:()=>this._done('Review deleted'),error:()=>undefined});
    }

    private _load(page:number,status?:string):void{
        this._testimonials.getAll({page,status}).subscribe({next:(myPage)=>this.myPage.set(myPage),error:()=>undefined});
    }

    private _done(myText:string):void{
        this._toast.success(myText);
        this._dashboard.refresh();
        this.goTo(this.myPage()?.page??1);
    }
}
