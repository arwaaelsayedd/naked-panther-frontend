import {IProduct} from './product.interface';

export interface IFaqForm{
    question:string;
    answer:string;
    order:number;
}

export interface IFaq extends IFaqForm{
    _id:string;
}

export interface IStaticPageForm{
    title:string;
    content:string;
}

export interface IStaticPage extends IStaticPageForm{
    _id:string;
    slug:string;
    updatedAt:string;
}

export const myPageSlugs=[
    {slug:'terms-and-conditions',label:'Terms and conditions'},
    {slug:'privacy',label:'Privacy'},
    {slug:'copyrights',label:'Copyrights'}
];

export interface IHomeContent{
    tag:string;
    title:string;
    subtitle:string;
}

export interface IHome{
    content:IHomeContent;
    newArrivals:IProduct[];
    bestSellers:IProduct[];
}

export interface IAbout{
    title:string;
    description:string;
    stats:{label:string;value:string}[];
}

export const myPlatforms=['facebook','instagram','tiktok','x','youtube','whatsapp','pinterest','linkedin'];

export interface ISocialLink{
    platform:string;
    url:string;
    isActive:boolean;
}

export interface ISettings{
    socialLinks:ISocialLink[];
}
