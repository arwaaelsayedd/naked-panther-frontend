import {Component,ElementRef,inject,viewChild} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {RouterLink} from '@angular/router';
import {catchError,of} from 'rxjs';
import {ICategory} from '../../core/interfaces/category.interface';
import {CategoryService} from '../../core/services/category.service';
import {ContentService} from '../../core/services/content.service';
import {ImageUrlPipe} from '../../shared/image-url.pipe';
import {ProductCard} from '../../shared/product-card';

@Component({
    selector:'app-home',
    imports:[RouterLink,ProductCard,ImageUrlPipe],
    templateUrl:'./home.html',
    styleUrl:'./home.css'
})
export class Home{
    private readonly _myHero=viewChild<ElementRef<HTMLElement>>('myHero');
    protected readonly myHome=toSignal(inject(ContentService).getHome().pipe(catchError(()=>of(null))));
    protected readonly myCategories=toSignal(inject(CategoryService).getAll().pipe(catchError(()=>of<ICategory[]>([]))),{initialValue:[]});

    // The light follows the pointer and shows the hidden spots
    protected moveLight(myEvent:PointerEvent):void{
        const myBox=this._myHero()?.nativeElement;
        if(!myBox) return;
        const {left,top}=myBox.getBoundingClientRect();
        myBox.classList.add('is-touched');
        myBox.style.setProperty('--light-x',`${myEvent.clientX-left}px`);
        myBox.style.setProperty('--light-y',`${myEvent.clientY-top}px`);
    }
}
