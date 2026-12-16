import {Component,computed,input} from '@angular/core';

// Shows plain text from the dashboard. An empty line starts a new paragraph, and "## " makes a heading.
@Component({
    selector:'app-text-blocks',
    host:{class:'block max-w-[68ch] space-y-4 text-lg leading-relaxed text-ash'},
    template:`
        @for(myBlock of myBlocks();track $index){
            @if(myBlock.isHeading){<h2 class="pt-4 font-display text-2xl text-mist">{{myBlock.text}}</h2>}
            @else{<p class="whitespace-pre-line">{{myBlock.text}}</p>}
        }`
})
export class TextBlocks{
    readonly text=input.required<string>();
    protected readonly myBlocks=computed(()=>this.text().replace(/\r/g,'').replace(/^(## .*)$/gm,'\n\n$1\n\n').split(/\n{2,}/)
        .map((myText)=>myText.trim()).filter(Boolean)
        .map((myText)=>({isHeading:myText.startsWith('## '),text:myText.replace(/^## /,'')})));
}
