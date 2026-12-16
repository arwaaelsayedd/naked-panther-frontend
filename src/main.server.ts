import {BootstrapContext,bootstrapApplication} from '@angular/platform-browser';
import {App} from './app/app';
import {config} from './app/app.config.server';

const bootstrap=(myContext:BootstrapContext)=>bootstrapApplication(App,config,myContext);

export default bootstrap;
