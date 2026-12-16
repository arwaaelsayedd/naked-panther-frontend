export interface IMessageForm{
    name:string;
    email:string;
    subject:string;
    message:string;
}

export interface IMessage extends IMessageForm{
    _id:string;
    isSeen:boolean;
    createdAt:string;
}
