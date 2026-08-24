import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  
  public Notifications  = signal<LoadingNotification[]>([]);

  public AddLoadingStatus( description : string, status : LoadingStatus) : number{
    // find highest id and increment
    let highestID = {ID :0, Description:"Initial", Status : LoadingStatus.SUCCEEDED};
    if(this.Notifications().length > 0)
    highestID = this.Notifications().reduce( 
      (previousValue : LoadingNotification, currentValue: LoadingNotification, currentIndex: number) =>
    {    
      if(previousValue.ID < currentValue.ID)
        return currentValue;
      else
        return previousValue;
    })
    const newID = highestID.ID+1;
    this.Notifications.update((current) => [...current, { ID : newID, Description: description, Status: status }]);
    return newID;
  }

  notifyDoneWithStatusID(statusID : number){
   let current = this.Notifications() ;
   
   let indexID = current.findIndex( (x) => x.ID == statusID);
   current.splice( indexID, 1);
   this.Notifications.update( (current2) => current );
  }
}

export interface LoadingNotification{
  ID : number;
  Description : string;
  Status : LoadingStatus;

}

export enum LoadingStatus{ IN_PROGRESS = 0, FAILED = 1, SUCCEEDED = 2}