import {Component,computed,inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {RouterLink} from '@angular/router';
import {catchError,of} from 'rxjs';
import {ICategory,ISubCategory} from '../../core/interfaces/category.interface';
import {CategoryService} from '../../core/services/category.service';
import {SubCategoryService} from '../../core/services/sub-category.service';
import {ImageUrlPipe} from '../../shared/image-url.pipe';

@Component({
    selector:'app-categories',
    imports:[RouterLink,ImageUrlPipe],
    templateUrl:'./categories.html'
})
export class Categories{
    private readonly _myCategories=toSignal(inject(CategoryService).getAll().pipe(catchError(()=>of<ICategory[]>([]))));
    private readonly _mySubCategories=toSignal(inject(SubCategoryService).getAll().pipe(catchError(()=>of<ISubCategory[]>([]))),{initialValue:[]});
    protected readonly myList=computed(()=>this._myCategories()?.map((myCategory)=>({
        ...myCategory,
        subCategories:this._mySubCategories().filter((mySub)=>mySub.category?._id===myCategory._id)
    })));
}
