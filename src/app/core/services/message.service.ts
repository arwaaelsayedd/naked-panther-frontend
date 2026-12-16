import {Injectable,inject} from '@angular/core';
import {Observable} from 'rxjs';
import {IPage,IParams} from '../interfaces/api.interface';
import {IMessage,IMessageForm} from '../interfaces/message.interface';
import {ApiService} from './api.service';

@Injectable({providedIn:'root'})
export class MessageService{
    private readonly _api=inject(ApiService);

    send(myBody:IMessageForm):Observable<null>{
        return this._api.post('/messages',myBody);
    }

    getAll(myQuery:IParams):Observable<IPage<IMessage>>{
        return this._api.get('/messages',myQuery);
    }

    setSeen(myId:string,isSeen:boolean):Observable<IMessage>{
        return this._api.patch(`/messages/${myId}/seen`,{isSeen});
    }

    delete(myId:string):Observable<null>{
        return this._api.delete(`/messages/${myId}`);
    }
}
