import {Component,computed,input,output} from '@angular/core';

@Component({
    selector:'app-pagination',
    template:`
        @if(pages()>1){
            <nav class="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pages">
                <button type="button" class="btn-line btn-small" [disabled]="page()<=1" (click)="changed.emit(page()-1)">Previous</button>
                @for(myPage of myPages();track $index){
                    @if(myPage){
                        <button type="button" (click)="changed.emit(myPage)" [attr.aria-current]="myPage===page()?'page':null" [attr.aria-label]="'Page '+myPage"
                                class="size-9 rounded-full text-sm font-semibold transition-colors"
                                [class]="myPage===page()?'bg-mist text-night':'text-ash hover:text-mist'">{{myPage}}</button>
                    }@else{
                        <span class="px-1 text-ash" aria-hidden="true">…</span>
                    }
                }
                <button type="button" class="btn-line btn-small" [disabled]="page()>=pages()" (click)="changed.emit(page()+1)">Next</button>
            </nav>
        }`
})
export class Pagination{
    readonly page=input.required<number>();
    readonly pages=input.required<number>();
    readonly changed=output<number>();

    // Example: 1 … 4 5 6 … 12. A 0 is the gap.
    protected readonly myPages=computed(()=>{
        const myLast=this.pages();
        const myNumbers=[1,this.page()-1,this.page(),this.page()+1,myLast].filter((myPage)=>myPage>=1&&myPage<=myLast);
        const myList=[...new Set(myNumbers)].sort((a,b)=>a-b);
        return myList.flatMap((myPage,i)=>i&&myPage-myList[i-1]>1?[0,myPage]:[myPage]);
    });
}
