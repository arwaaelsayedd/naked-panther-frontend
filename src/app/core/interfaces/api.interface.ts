export interface IApiResponse<T>{
    message:string;
    data:T;
}

export interface IApiError{
    status:number;
    message:string;
    error:string;
    details?:{field:string;message:string}[];
}

export interface IPage<T>{
    items:T[];
    total:number;
    page:number;
    pages:number;
}

export type IParams=Record<string,string|number|boolean|null|undefined>;
