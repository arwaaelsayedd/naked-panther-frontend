import {Component,inject} from '@angular/core';
import {ConfirmService} from '../core/services/confirm.service';
import {Modal} from './modal';

@Component({
    selector:'app-confirm-box',
    imports:[Modal],
    template:`
        @if(_confirm.myQuestion();as myQuestion){
            <app-modal [title]="myQuestion.title" (closed)="myQuestion.answer(false)">
                <p class="text-ash">{{myQuestion.text}}</p>
                <div class="mt-8 flex flex-wrap justify-end gap-3">
                    <button type="button" class="btn-line" (click)="myQuestion.answer(false)">Keep it</button>
                    <button type="button" class="btn" (click)="myQuestion.answer(true)">{{myQuestion.action}}</button>
                </div>
            </app-modal>
        }`
})
export class ConfirmBox{
    protected readonly _confirm=inject(ConfirmService);
}
