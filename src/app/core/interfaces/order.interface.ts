export type IOrderStatus='pending'|'preparing'|'shipped'|'delivered'|'rejected'|'cancelled_by_admin'|'cancelled_by_user'|'refund';

export const myOrderStatuses:{value:IOrderStatus;label:string}[]=[
    {value:'pending',label:'Pending'},
    {value:'preparing',label:'Preparing'},
    {value:'shipped',label:'Shipped'},
    {value:'delivered',label:'Delivered'},
    {value:'rejected',label:'Rejected'},
    {value:'cancelled_by_admin',label:'Cancelled by store'},
    {value:'cancelled_by_user',label:'Cancelled by customer'},
    {value:'refund',label:'Refunded'}
];

export interface IOrderItem{
    product:string;
    name:string;
    image:string;
    qty:number;
    price:number;
}

export interface IOrder{
    _id:string;
    orderNo:string;
    items:IOrderItem[];
    addressText:string;
    phone:string;
    total:number;
    status:IOrderStatus;
    createdAt:string;
}

export interface IAdminOrder extends IOrder{
    user:{_id:string;name:string;email:string}|null;
}
