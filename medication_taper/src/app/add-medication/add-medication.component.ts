import { Component, Inject, OnInit } from '@angular/core';
import { IMedication, MedicationDosesService } from '../medication-doses-table/medication-doses.service';
import { TimezonesService } from '../timezones.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { IPrescription, PrescriptionsService } from '../prescriptions-table/prescriptions.service';
import { FormControl } from '@angular/forms';

@Component({
    selector: 'app-add-medication',
    templateUrl: './add-medication.component.html',
    styleUrls: ['./add-medication.component.css'],
    standalone: false
})
export class AddMedicationComponent implements OnInit {

public constructor(@Inject(MAT_DIALOG_DATA) 
                public data: 
                {
                  prescriptionId: number,
                  dose : IMedication | null
                },
                private service : MedicationDosesService,
                private timeService : TimezonesService,
                private medicationService : PrescriptionsService 
               ){

      if(!data.dose || data.dose == null){
        let now = new Date(Date.now());
        this.date = this.formatForDatetimeLocal(now);
        this.currentDose = this.CreateNewDose(now, data.prescriptionId);
        
      } 
      
  }
  
  prescriptionFormControl = new FormControl();
  async ngOnInit() {
    this.prescriptions = await this.medicationService.getAllPrescriptionsForPerson();
    this.selectedPrescriptionId = this.currentDose?.PrescriptionID ?? 0;
    this.setSelectedPrescription(this.selectedPrescriptionId);

    // If we already have a dose passed to this class.
    if(this.data.dose){
        this.currentDose = this.data.dose;
        this.setSelectedPrescription(this.currentDose.PrescriptionID);        
        this.tabletWeight_mg = this.selectedPrescription?.DoseMG ?? 0;
        this.doseWeight_mg  = this.currentDose.DoseTakenMG;
        // I need to correct the date time because the server is adjusting it.
        if(this.currentDose.DateTimeConsumed)
          this.date = this.formatForDatetimeLocal(new Date(this.currentDose.DateTimeConsumed));
        else
          this.date = this.formatForDatetimeLocal(new Date(Date.now()));
    }
  }


  prescriptions : IPrescription[] = [];

  private CreateNewDose(now : Date, prescriptionId : number) : IMedication {    
    
    let dose = <IMedication>{ 
      DateTimeConsumed : now.toISOString(), 
      Id : 0, 
      CreatedUser : "",
      CreatedDate : now.toISOString(),
      UpdatedUser : "",
      UpdatedDate : "",
      PrescriptionID : prescriptionId
    };
    return dose;
  }

  public SaveMedication(){
    this.updateDose(this.currentDose);
    if(this.currentDose?.Id == 0)
      this.service.createNew(this.currentDose); 
    else
      this.service.update(this.currentDose);
  }  
  

  date !: string;
  currentDose !: IMedication;
  option = ""; // used for note type links.


  selectedPrescription : IPrescription | null = null;
  selectedPrescriptionId = 0;
  private updateDose(n : IMedication){    
    n.DateTimeConsumed = this.date;
    let selectedMg = 0;
    let prescriptionId = 0;
    this.setSelectedPrescription(this.selectedPrescriptionId);
    if( this.selectedPrescription ){
      selectedMg = this.selectedPrescription.DoseMG;
      prescriptionId = this.selectedPrescription.Id;
    }
    n.DoseTakenMG = (this.doseWeight_mg / this.tabletWeight_mg)*selectedMg;
    n.PrescriptionID = this.selectedPrescriptionId;
  }

  tabletWeight_mg : number = 1;
  doseWeight_mg : number = 1;

  setSelectedPrescription(prescriptionId : number){
    
    this.selectedPrescription = this.prescriptions.find( x => x.Id == prescriptionId) ?? null;
    if(this.selectedPrescription)
      this.selectedPrescriptionId = this.selectedPrescription?.Id
  }

  // padding function provided by claude - datetime-local not binding value but datetime type does
  formatForDatetimeLocal(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
}
