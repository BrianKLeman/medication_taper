import { Component } from '@angular/core';
import { IPhenomena, PhenomenaService } from './phenomena.service';
import { LoadingService, LoadingStatus } from '../loading-service.service';

@Component({
    selector: 'phenomena-table',
    templateUrl: './phenomena-table.component.html',
    styleUrls: ['./../app.component.css'],
    standalone: false
})
export class PhenomenaTableComponent {
  constructor(private phenomenaService : PhenomenaService,
    private readonly loadingService : LoadingService
  ){
  }
  async ngOnInit(): Promise<void> {
    let statusID = this.loadingService.AddLoadingStatus("Fetching Phenomena Records", LoadingStatus.IN_PROGRESS)
    await this.refresh();
    this.loadingService.notifyDoneWithStatusID(statusID);
  }

  async showNotes(phenomena : IPhenomena){
    phenomena.ShowNotes = !phenomena.ShowNotes;    
  }

  public async refresh(){
      let x = await this.phenomenaService.getAllPhenomenaForPerson();
      this.phenomena = x ?? [];
      console.log("Refreshed Phenomena "+ x?.length);
      return x?.length ?? 0;
  }

  phenomena : IPhenomena[] | null = null;
}

