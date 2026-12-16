import {Component,computed,inject,signal} from '@angular/core';
import {Router,RouterLink,RouterLinkActive,RouterOutlet} from '@angular/router';
import {toSignal} from '@angular/core/rxjs-interop';
import {catchError,map,of} from 'rxjs';
import {ISocialLink,myPageSlugs} from '../core/interfaces/content.interface';
import {ICategory} from '../core/interfaces/category.interface';
import {AuthService} from '../core/services/auth.service';
import {CartService} from '../core/services/cart.service';
import {CategoryService} from '../core/services/category.service';
import {ContentService} from '../core/services/content.service';

@Component({
    selector:'app-shop-layout',
    imports:[RouterOutlet,RouterLink,RouterLinkActive],
    templateUrl:'./shop-layout.html'
})
export class ShopLayout{
    private readonly _router=inject(Router);
    protected readonly _auth=inject(AuthService);
    protected readonly _cart=inject(CartService);
    protected readonly isMenuOpen=signal(false);
    protected readonly myPages=myPageSlugs;
    protected readonly myYear=new Date().getFullYear();
    private readonly _myCategories=toSignal(inject(CategoryService).getAll().pipe(catchError(()=>of<ICategory[]>([]))),{initialValue:[]});
    protected readonly myLinks=computed(()=>[
        {path:'/products',label:'All clothes'},
        ...this._myCategories().slice(0,4).map(({slug,name})=>({path:`/categories/${slug}`,label:name})),
        {path:'/about',label:'About'}
    ]);
    protected readonly mySocialLinks=toSignal(inject(ContentService).getSettings().pipe(
        map((mySettings)=>mySettings.socialLinks.filter((myLink)=>myLink.isActive)),
        catchError(()=>of<ISocialLink[]>([]))
    ),{initialValue:[]});

    protected logout():void{
        this.isMenuOpen.set(false);
        this._auth.logout();
        this._router.navigateByUrl('/');
    }
}
