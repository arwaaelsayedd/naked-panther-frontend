// Days are handled as text like 2026-12-31, so time zones can not move them
export const toDay=(myDate:Date):string=>
    `${myDate.getFullYear()}-${String(myDate.getMonth()+1).padStart(2,'0')}-${String(myDate.getDate()).padStart(2,'0')}`;

export const addDays=(myDay:string,myCount:number):string=>{
    const myDate=new Date(`${myDay}T00:00:00Z`);
    myDate.setUTCDate(myDate.getUTCDate()+myCount);
    return myDate.toISOString().slice(0,10);
};

export const showDay=(myDay:string):string=>
    new Date(`${myDay}T00:00:00Z`).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
