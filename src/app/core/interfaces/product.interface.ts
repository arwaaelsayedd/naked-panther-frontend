import {ICategoryRef} from './category.interface';
import {IParams} from './api.interface';

export type ISeason='winter'|'summer'|'all';

export interface IProduct{
    _id:string;
    name:string;
    desc:string;
    price:number;
    // The API sends the stock only when it is 3 or less, or when you are an admin
    stock?:number;
    outOfStock:boolean;
    slug:string;
    image:string;
    category:ICategoryRef;
    subCategory:ICategoryRef;
    season:ISeason;
    isAvailable:boolean;
    newArrival:boolean;
    bestSeller:boolean;
}

export interface IProductDetails extends IProduct{
    rating:{average:number;count:number};
}

export interface IProductQuery extends IParams{
    page?:number;
    limit?:number;
    category?:string;
    subCategory?:string;
    season?:string;
    newArrival?:boolean|string;
    bestSeller?:boolean|string;
    search?:string;
    sort?:string;
    all?:boolean;
}
