import {Component,inject,signal} from '@angular/core';
import {FormArray,FormControl,FormGroup,NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {Observable,finalize} from 'rxjs';
import {ISocialLink,myPlatforms} from '../../core/interfaces/content.interface';
import {ContentService} from '../../core/services/content.service';
import {ToastService} from '../../core/services/toast.service';
import {linkRule} from '../../core/utils/validators';
import {FieldError} from '../../shared/field-error';

type IStatForm=FormGroup<{label:FormControl<string>;value:FormControl<string>}>;
type ILinkForm=FormGroup<{platform:FormControl<string>;url:FormControl<string>;isActive:FormControl<boolean>}>;

@Component({
    selector:'app-admin-content',
    imports:[ReactiveFormsModule,FieldError],
    templateUrl:'./content.html'
})
export class AdminContent{
    private readonly _content=inject(ContentService);
    private readonly _toast=inject(ToastService);
    private readonly _form=inject(NonNullableFormBuilder);
    protected readonly myPlatforms=myPlatforms;
    protected readonly isBusy=signal(false);

    protected readonly myHome=this._form.group({
        title:['',[Validators.required,Validators.minLength(2),Validators.maxLength(120)]],
        subtitle:['',Validators.maxLength(300)],
        tag:['',Validators.maxLength(60)]
    });
    protected readonly myAbout=this._form.group({
        title:['',[Validators.required,Validators.minLength(2),Validators.maxLength(120)]],
        description:['',[Validators.required,Validators.minLength(2),Validators.maxLength(5000)]],
        stats:new FormArray<IStatForm>([])
    });
    protected readonly myLinks=new FormArray<ILinkForm>([]);

    constructor(){
        this._content.getHome().subscribe({next:({content})=>this.myHome.patchValue(content),error:()=>undefined});
        this._content.getAbout().subscribe({
            next:({title,description,stats})=>{
                this.myAbout.patchValue({title,description});
                stats.forEach((myStat)=>this.addStat(myStat));
            },
            error:()=>undefined
        });
        this._content.getSettings().subscribe({next:({socialLinks})=>socialLinks.forEach((myLink)=>this.addLink(myLink)),error:()=>undefined});
    }

    protected addStat(myStat={label:'',value:''}):void{
        this.myAbout.controls.stats.push(this._form.group({
            label:[myStat.label,[Validators.required,Validators.maxLength(60)]],
            value:[myStat.value,[Validators.required,Validators.maxLength(30)]]
        }));
    }

    protected addLink(myLink:ISocialLink={platform:'instagram',url:'',isActive:true}):void{
        this.myLinks.push(this._form.group({
            platform:[myLink.platform],
            url:[myLink.url,[Validators.required,linkRule]],
            isActive:[myLink.isActive]
        }));
    }

    protected saveHome():void{
        this._save(this.myHome,()=>this._content.saveHome(this.myHome.getRawValue()),'Home page saved');
    }

    protected saveAbout():void{
        this._save(this.myAbout,()=>this._content.saveAbout(this.myAbout.getRawValue()),'About page saved');
    }

    protected saveLinks():void{
        this._save(this.myLinks,()=>this._content.saveSettings({socialLinks:this.myLinks.getRawValue()}),'Links saved');
    }

    private _save(myForm:FormGroup|FormArray,myRequest:()=>Observable<unknown>,myText:string):void{
        myForm.markAllAsTouched();
        if(myForm.invalid) return;
        this.isBusy.set(true);
        myRequest().pipe(finalize(()=>this.isBusy.set(false))).subscribe({next:()=>this._toast.success(myText),error:()=>undefined});
    }
}
