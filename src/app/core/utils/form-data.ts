// Makes the body for requests that can have an image
export const toFormData=(myValues:Record<string,unknown>,myImage:File|null):FormData=>{
    const myBody=new FormData();
    for(const [myKey,myValue] of Object.entries(myValues))
        if(myValue!==null&&myValue!==undefined&&myValue!=='') myBody.append(myKey,String(myValue));
    if(myImage) myBody.append('image',myImage);
    return myBody;
};
