import {Pipe,PipeTransform} from '@angular/core';
import {environment} from '../../environments/environment';

// "/uploads/a.webp" => "http://localhost:3000/uploads/a.webp"
@Pipe({name:'imageUrl'})
export class ImageUrlPipe implements PipeTransform{
    transform(myPath:string):string{
        return environment.uploadsUrl+myPath;
    }
}
