export interface ICategoryRef{
    _id:string;
    name:string;
    slug:string;
}

export interface ICategory extends ICategoryRef{
    image:string;
    isAvailable:boolean;
}

export interface ISubCategory extends ICategoryRef{
    image:string;
    isAvailable:boolean;
    category:ICategoryRef;
}

export interface ICategoryDetails extends ICategory{
    subCategories:(Omit<ISubCategory,'category'>&{category:string})[];
}
