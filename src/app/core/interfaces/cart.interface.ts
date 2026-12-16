import {IProduct} from './product.interface';

export interface IGuestItem{
    product:string;
    qty:number;
    priceAtAdd:number;
}

export interface ICartItem{
    product:IProduct;
    qty:number;
    priceAtAdd:number;
    currentPrice:number;
    isPriceChanged:boolean;
    enoughStock:boolean;
    lineTotal:number;
}

export interface ICart{
    items:ICartItem[];
    count:number;
    total:number;
    hasPriceChanges:boolean;
    hasStockProblem:boolean;
    removedCount:number;
    // Only after a merge: names of the products that got a smaller quantity
    adjusted?:string[];
}
