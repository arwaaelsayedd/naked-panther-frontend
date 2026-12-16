import {ApplicationConfig,Injectable,inject,provideBrowserGlobalErrorListeners} from '@angular/core';
import {provideHttpClient,withFetch,withInterceptors} from '@angular/common/http';
import {Title,provideClientHydration,withEventReplay} from '@angular/platform-browser';
import {RouterStateSnapshot,TitleStrategy,provideRouter,withComponentInputBinding,withInMemoryScrolling} from '@angular/router';
import {routes} from './app.routes';
import {authInterceptor} from './core/interceptors/auth.interceptor';
import {errorInterceptor} from './core/interceptors/error.interceptor';
import {loadingInterceptor} from './core/interceptors/loading.interceptor';

// "Cart" => "Cart | Naked Panther"
@Injectable()
class StoreTitle extends TitleStrategy{
    private readonly _title=inject(Title);

    override updateTitle(myState:RouterStateSnapshot):void{
        const myTitle=this.buildTitle(myState);
        this._title.setTitle(myTitle?`${myTitle} | Naked Panther`:'Naked Panther');
    }
}

export const appConfig:ApplicationConfig={
    providers:[
        provideBrowserGlobalErrorListeners(),
        provideRouter(routes,withComponentInputBinding(),withInMemoryScrolling({scrollPositionRestoration:'enabled',anchorScrolling:'enabled'})),
        provideClientHydration(withEventReplay()),
        provideHttpClient(withFetch(),withInterceptors([loadingInterceptor,authInterceptor,errorInterceptor])),
        {provide:TitleStrategy,useClass:StoreTitle}
    ]
};
