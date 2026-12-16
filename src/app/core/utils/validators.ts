import {Validators} from '@angular/forms';

// The same rules as the API
export const phoneRule=Validators.pattern(/^\+?[0-9]{8,15}$/);
export const passwordRules=[Validators.required,Validators.minLength(8),Validators.maxLength(72),Validators.pattern(/^(?=.*[A-Za-z؀-ۿ])(?=.*[0-9]).*$/)];
export const linkRule=Validators.pattern(/^https?:\/\/\S+\.\S+/);
