import {RenderMode,ServerRoute} from '@angular/ssr';

// Pages that need a login or local storage are made in the browser.
// All other pages are made on the server, so they open fast and Google can read them.
export const serverRoutes:ServerRoute[]=[
    ...['cart','checkout','login','signup','profile','admin','admin/**'].map((path)=>({path,renderMode:RenderMode.Client as const})),
    {path:'**',renderMode:RenderMode.Server}
];
