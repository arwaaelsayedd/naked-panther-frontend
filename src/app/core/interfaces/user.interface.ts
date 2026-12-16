export type IRole='user'|'admin';

export interface IAddress{
    _id:string;
    label:string;
    city:string;
    street:string;
    building:string;
    notes:string;
    phone:string;
    isDefault:boolean;
}

export type IAddressForm=Omit<IAddress,'_id'>;

export interface IUser{
    _id:string;
    name:string;
    email:string;
    role:IRole;
    addresses:IAddress[];
    createdAt:string;
}

export interface IAuthResult{
    token:string;
    user:IUser;
}
