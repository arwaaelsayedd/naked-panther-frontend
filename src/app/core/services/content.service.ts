import {Injectable,inject} from '@angular/core';
import {Observable} from 'rxjs';
import {IAbout,IHome,IHomeContent,ISettings,IStaticPage,IStaticPageForm} from '../interfaces/content.interface';
import {ApiService,silent} from './api.service';

// Home page, about page, static pages and site settings
@Injectable({providedIn:'root'})
export class ContentService{
    private readonly _api=inject(ApiService);

    getHome():Observable<IHome>{
        return this._api.get('/home');
    }

    saveHome(myBody:IHomeContent):Observable<IHomeContent>{
        return this._api.put('/home',myBody);
    }

    getAbout():Observable<IAbout>{
        return this._api.get('/about');
    }

    saveAbout(myBody:IAbout):Observable<IAbout>{
        return this._api.put('/about',myBody);
    }

    getPage(mySlug:string):Observable<IStaticPage>{
        return this._api.get(`/pages/${encodeURIComponent(mySlug)}`,{},silent());
    }

    getPages():Observable<IStaticPage[]>{
        return this._api.get('/pages');
    }

    savePage(mySlug:string,myBody:IStaticPageForm):Observable<IStaticPage>{
        return this._api.put(`/pages/${mySlug}`,myBody);
    }

    getSettings():Observable<ISettings>{
        return this._api.get('/settings',{},silent());
    }

    saveSettings(myBody:ISettings):Observable<ISettings>{
        return this._api.put('/settings',myBody);
    }
}
