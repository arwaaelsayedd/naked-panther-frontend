export type ITestimonialStatus='pending'|'accepted'|'rejected';

export interface IReview{
    _id:string;
    rank:number;
    message:string;
    createdAt:string;
    userName:string;
}

export interface ITestimonial{
    _id:string;
    rank:number;
    message:string;
    status:ITestimonialStatus;
    createdAt:string;
    user:{_id:string;name:string;email:string}|null;
    product:{_id:string;name:string;slug:string;image:string}|null;
}
