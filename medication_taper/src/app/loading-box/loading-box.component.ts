import { Component, Input } from '@angular/core';
import { LoadingService } from '../loading-service.service';

/* Originally from claude.ai */
@Component({
  selector: 'app-loading-box',
  templateUrl: './loading-box.component.html',
  styleUrl: './loading-box.component.css',
  standalone: false
})
export class LoadingBoxComponent {
  @Input() visible = true;
  @Input() message = 'Loading...';

  constructor(
    private loadingService : LoadingService
  ){

  }

  getNotifications(){
    return this.loadingService.Notifications();
  }

  hasNotifications(){
    return this.loadingService.Notifications().length > 0
  }

  
}
