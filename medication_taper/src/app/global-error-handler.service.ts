import { ErrorHandler, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GlobalErrorHandlerService implements ErrorHandler {
  handleError(error: any): void {
    // first line is from claude.ai
    const message = error?.rejection?.message   // unwrap zone.js promise rejection
                  ?? error?.message               // standard Error
                  ?? String(error);                // fallback for non-Error throws

    this.errorsList.update( (original : Error[]) => [...original, {ID : 0, Title : "errorTitle", Description : message}]);
  }
  
  errorsList = signal<Error[]>([]);
  public HasErrors(){
    return this.errorsList().length > 0;
  }

  public GetErrors(){
    return this.errorsList();
  }
}

export interface Error {
  ID : number;
  Title : string;
  Description : string;
}
