import {Component,OnDestroy,computed,inject,input,output,signal} from '@angular/core';
import {ToastService} from '../core/services/toast.service';
import {ImageUrlPipe} from './image-url.pipe';

// Picks one image, checks it and shows it before it is sent
@Component({
    selector:'app-image-input',
    imports:[ImageUrlPipe],
    template:`
        <div class="flex items-center gap-5">
            <div class="aspect-4/5 w-24 shrink-0 overflow-hidden rounded-md bg-ghost">
                @if(_myPreview()){<img [src]="_myPreview()" alt="New image" class="size-full object-cover">}
                @else if(current()){<img [src]="current()|imageUrl" alt="Current image" class="size-full object-cover">}
            </div>
            <div class="min-w-0">
                <label class="label" for="image">{{label()}}</label>
                <input id="image" type="file" accept="image/jpeg,image/png,image/webp" (change)="pick($event)"
                       class="block w-full text-sm text-ash file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-ghost file:px-4 file:py-2 file:font-semibold file:text-mist">
                <p class="mt-2 text-sm text-ash">JPG, PNG or WEBP, 2MB or less. Tall pictures (4:5) look best.</p>
            </div>
        </div>`
})
export class ImageInput implements OnDestroy{
    private readonly _toast=inject(ToastService);
    readonly current=input('');
    readonly isRequired=input(false);
    readonly picked=output<File|null>();
    protected readonly _myPreview=signal('');
    protected readonly label=computed(()=>this.current()?'Change image':this.isRequired()?'Image':'Image (optional)');

    ngOnDestroy():void{
        this._clear();
    }

    protected pick(myEvent:Event):void{
        const myInput=myEvent.target as HTMLInputElement;
        const myFile=myInput.files?.[0]??null;
        this._clear();
        if(!myFile) return this.picked.emit(null);
        const isWrongType=!['image/jpeg','image/png','image/webp'].includes(myFile.type);
        if(isWrongType||myFile.size>2*1024*1024){
            this._toast.error(isWrongType?'Choose a JPG, PNG or WEBP image':'This image is bigger than 2MB');
            myInput.value='';
            return this.picked.emit(null);
        }
        this._myPreview.set(URL.createObjectURL(myFile));
        this.picked.emit(myFile);
    }

    private _clear():void{
        if(this._myPreview()) URL.revokeObjectURL(this._myPreview());
        this._myPreview.set('');
    }
}
