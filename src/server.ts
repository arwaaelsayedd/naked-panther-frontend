import {AngularNodeAppEngine,createNodeRequestHandler,isMainModule,writeResponseToNodeResponse} from '@angular/ssr/node';
import express from 'express';
import {join} from 'node:path';

const app=express();
const myAngular=new AngularNodeAppEngine();

// Ready files: scripts, styles, fonts and pictures
app.use(express.static(join(import.meta.dirname,'../browser'),{maxAge:'1y',index:false,redirect:false}));

// Everything else is a page
app.use((req,res,next)=>{
    myAngular.handle(req)
        .then((myResponse)=>myResponse?writeResponseToNodeResponse(myResponse,res):next())
        .catch(next);
});

if(isMainModule(import.meta.url)||process.env['pm_id']){
    const myPort=process.env['PORT']||4000;
    app.listen(myPort,(myError)=>{
        if(myError) throw myError;
        console.log(`The website is running on http://localhost:${myPort}`);
    });
}

// Used by the Angular CLI
export const reqHandler=createNodeRequestHandler(app);
