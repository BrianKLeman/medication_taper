import { Component, ErrorHandler, Output } from '@angular/core';
import { ErrorhandlingService } from '../errorhandling.service';
import { GlobalErrorHandlerService } from '../global-error-handler.service';

@Component({
  selector: 'app-error-viewer',
  templateUrl: './error-viewer.component.html',
  styleUrl: './error-viewer.component.css',
  standalone: false
})
export class ErrorViewerComponent {
  constructor(private errorHandler : GlobalErrorHandlerService){
  }

  @Output()
  public HasErrors(){
    return this.errorHandler.HasErrors();
  }

  public GetErrors(){
    return this.errorHandler.GetErrors();
  }
}
