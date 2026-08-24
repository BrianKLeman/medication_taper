import { Component, OnInit } from '@angular/core';
import { ILearningAim, LearningAimsService } from './learning-aims.service';
import { TimezonesService } from '../timezones.service';
import { LoadingService, LoadingStatus } from '../loading-service.service';

@Component({
    selector: 'learning-aims-table',
    templateUrl: './learning-aims-table.component.html',
    styleUrls: ['./../app.component.css'],
    standalone: false
})
export class LearningAimsTableComponent implements OnInit {

  constructor(private aimsService : LearningAimsService,
    private timeService : TimezonesService,
    private loadingService : LoadingService
  ){
  }
  async ngOnInit(): Promise<void> {
    await this.refreshAims();
  }


  async showNotes(aim : ILearningAim){
    aim.ShowNotes = !aim.ShowNotes;    
  }
  public adjustForTimezone(date : string | Date | null){
    if(date)
      if(typeof(date) === typeof(" "))
        return this.timeService.adjustForTimezoneStr(date as string);
      else
        return this.timeService.adjustForTimezone(date as Date);

    return "";
  }

  public async refreshAims(){
    const loadingID = this.loadingService.AddLoadingStatus("Fetching aims...", LoadingStatus.IN_PROGRESS);
      let x = await this.aimsService.getAllAimsForPerson();
      this.aims = x ?? [];
      this.loadingService.notifyDoneWithStatusID(loadingID);
      console.log("Refreshed Aims "+ x?.length);
      return x?.length ?? 0;
  }

  aims : ILearningAim[] | null = null;

  async showTasks(aim : ILearningAim){
    aim.ShowTasks = !aim.ShowTasks;    
  }
}
