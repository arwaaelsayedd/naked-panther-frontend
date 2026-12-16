export interface IOverview{
    pendingOrders:number;
    pendingTestimonials:number;
    unseenMessages:number;
}

export interface ISalesDay{
    day:string;
    total:number;
    orders:number;
}

export interface ISalesPeriod{
    from:string;
    to:string;
    totalSales:number;
    itemsSold:number;
    ordersCount:number;
    salesByDay:ISalesDay[];
    topProducts:{product:string;name:string;qty:number;total:number}[];
}

export interface ISalesReport{
    current:ISalesPeriod;
    previous:ISalesPeriod|null;
    // The change in percent. null means there was nothing to compare with
    change:{totalSales:number|null;itemsSold:number|null;ordersCount:number|null}|null;
}
