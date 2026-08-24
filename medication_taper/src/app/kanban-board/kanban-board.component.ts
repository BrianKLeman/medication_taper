import { AfterViewInit, Component, Input, OnInit, ViewChild } from '@angular/core';
import { COMPLETED, IN_PROGRESS, IN_REVIEW, ITasks, ITasksGroupsViewModel, NOT_STARTED, READY, STARTED, TasksService } from './tasks.service';
import { TaskFormComponent } from '../task-form/task-form.component';
import { MatDialog } from '@angular/material/dialog';
import { LinkTaskToComponent } from '../link-task-to/link-task-to.component';
import { GroupsService, IGroups } from '../groups.service';
import { IGroupsSelectionVM } from '../groups/groups.component';
import { ISprint, SprintsService } from '../sprints.service';
import { FeaturesService, IFeature } from '../features.service';
import { SprintChartComponent } from '../sprint-chart/sprint-chart.component';
import { TaskLinksService } from '../link-task-to/task-links.service';
import { EpicDialogComponent } from '../epic-dialog/epic-dialog.component';
import { LoadingService, LoadingStatus } from '../loading-service.service';

@Component({
    selector: 'app-kanban-board',
    templateUrl: './kanban-board.component.html',
    styleUrls: ['./kanban-board.component.css'],
    standalone: false
})
export class KanbanBoardComponent implements AfterViewInit {

  //#region setup
  constructor(private tasksService : TasksService,
              private dialog : MatDialog,
             private groupsService : GroupsService,
              private sprintsService : SprintsService,
            private featuresService : FeaturesService,
          private taskLinksService : TaskLinksService,
        private loadingService : LoadingService){   
  }

  @Input()
  public table : string = "";

  @Input()
  public recordID : number = 0;
  
  @Input()
  public groupIDs : number[] = [];

  @Input()
  public sprintID : number = 0;
  
  public features : IFeature[] = [];

   @ViewChild('burndownChart')
    public chartComponent !: SprintChartComponent;

  async ngAfterViewInit() {
    let groups = await this.groupsService.getAllGroupsForPerson();
    
    await this.refreshSprints();
    await this.refresh();

  }

  public filterFeaturesWithAvailableTasks(tasks : ITasksGroupsViewModel[], features : IFeature[]) : IFeature[]{
    const defaultFeature : IFeature = {Name : "N/A", Details : "", Id : 0, PersonID : 0, ProjectID : 0, LearningAimID : 0, RoadMapID : 0, CreatedDate : null};
    let filteredFeatures = [defaultFeature];
    for(let f of features){
      for(let t of tasks){
        let exists = t.Features.find( (feature) => feature.Id == f.Id) ;
        if(exists != undefined && filteredFeatures.find((feature)=> feature.Id == f.Id) == undefined){
          filteredFeatures.push(exists);
        }
      }
    }
    return filteredFeatures;
  }
  public filter(arg : ITasksGroupsViewModel[], f : IFeature){
    if(f.Id == 0)
      return arg.filter( x => x.Features.length == 0);

    return arg.filter( x => x.Features.some( x => x.Id == f.Id));
  }
//#endregion

//#region Initialise

  public async onValueChanged(arg : any){
    await this.refresh();
  }

  public filterTasks(toFilter : ITasksGroupsViewModel[]) : ITasksGroupsViewModel[]{
    let tasks = toFilter;
     if(this.sprintID > 0){
      tasks = this.filterBySprint(this.sprintID, tasks);
    }

    if(this.sprintID == -2) // Uncommitted Backlog
    {
      tasks = this.filterByUncommitted(tasks);
    }

    if(this.groupIDs.length > 0){
      console.log(tasks.length + " - group " + this.groupIDs);
      let group = this.groupIDs;
      let filtered = tasks;
      console.log
      tasks = [];
      for( let f of filtered)
        if(f.Groups)
          for(let g of f.Groups)
            if(group.indexOf(g.Id) > -1)
              tasks.push(f);
    }

    return tasks;
  }
  private async refresh(){

    const loadingID = this.loadingService.AddLoadingStatus("Refreshing Board", LoadingStatus.IN_PROGRESS);

    let features : IFeature[] = [];
    let tasks = [];
    if(this.table.trim() == ""){
      features = await this.featuresService.getAllFeaturesForPerson();
      tasks = await this.tasksService.getAllForPersonWithExtras() ?? [];
    }
    else{
      if( this.table == "LEARNING_AIMS")
        features = await this.featuresService.getAllFeaturesForLearningAimAndPerson(this.recordID);
      else if (this.table == "PROJECTS")
        features = await this.featuresService.getAllFeaturesForProjectAndPerson(this.recordID);
      else
        features = this.features;
      tasks = await this.tasksService.getAllWithExtrasForPersonTableRecord(this.table, this.recordID) ?? [];
    }
    tasks = tasks.sort( (a, b) => a.Task.Order - b.Task.Order);
    this.Tasks = [...tasks];
   
    tasks = this.filterTasks(tasks);

    const sprint = this.sprints.find( (x : ISprint) => x.Id == this.sprintID);
    if(sprint != null && sprint != undefined)
      this.chartComponent.createBurndownChart(tasks, sprint); 

    features = this.filterFeaturesWithAvailableTasks(tasks, features);
    this.features = [...features]
    this.InProgress.length = 0;
    this.InProgress.push(...tasks.filter((value : ITasksGroupsViewModel) => 
    {
      return value.Task.Status == IN_PROGRESS;
    }));

    this.Started.length = 0;
    this.Started.push(...tasks.filter((value : ITasksGroupsViewModel) => 
      {
        return value.Task.Status == STARTED;
      }));

      this.Ready.length = 0;
      this.Ready.push(...tasks.filter((value : ITasksGroupsViewModel) => 
        {
          return value.Task.Status == READY;
        }));

    this.NotStarted.length = 0;
    
    this.NotStarted.push(...tasks.filter((value : ITasksGroupsViewModel) => 
    {
      return value.Task.Status == NOT_STARTED;
    }));
    console.log(this.NotStarted.length);

    this.Completed.length = 0;
    this.Completed.push(...tasks.filter((value : ITasksGroupsViewModel) => 
    {
      return value.Task.Status == COMPLETED;
    }));

    this.InReview.length = 0;
    this.InReview.push(...tasks.filter((value : ITasksGroupsViewModel) => 
    {
      return value.Task.Status == IN_REVIEW;
    }));
    this.loadingService.notifyDoneWithStatusID(loadingID);
  }
  public Tasks : ITasksGroupsViewModel[] = [];

  
  public Started : ITasksGroupsViewModel[] = [];
  public Ready : ITasksGroupsViewModel[] = [];
  public InProgress : ITasksGroupsViewModel[] = [];
  public NotStarted : ITasksGroupsViewModel[] = [];
  public InReview : ITasksGroupsViewModel[] = [];
  public Completed : ITasksGroupsViewModel[] = [];
//#endregion
  //#region Drag&Drop
  async onDropNotStarted(arg : any){
    var t = this.getTask();
    if(t){
      this.NotStarted.push(t);
      t.Task.Status = NOT_STARTED;
      await this.tasksService.UpdateTask(t.Task);
    }
  }

  async onDropInStarted(arg : any){
    var t = this.getTask();
    if(t){
      this.Started.push(t);
      t.Task.Status = STARTED;
      await this.tasksService.UpdateTask(t.Task);
    }
  }

  async onDropInProgress(arg : any){
    var t = this.getTask();
    if(t){
      this.InProgress.push(t);
      t.Task.Status = IN_PROGRESS;
      await this.tasksService.UpdateTask(t.Task);
    }
  }

  async onDropInReady(arg : any){
    var t = this.getTask();
    if(t){
      this.Ready.push(t);
      t.Task.Status = READY;
      await this.tasksService.UpdateTask(t.Task);
    }
  }

  async onDropInReview(arg : any){
    var t = this.getTask();
    if(t){
      this.InReview.push(t);
      t.Task.Status = IN_REVIEW;
      await this.tasksService.UpdateTask(t.Task);
    }
  }

  async onDropComplete(arg : any){
    var t = this.getTask();
    if(t){
      this.Completed.push(t);
      t.Task.Status = COMPLETED;
      t.Task.DateCompleted = new Date(Date.now());
      await this.tasksService.UpdateTask(t.Task);
    }
  }

  allowDrop(arg : any){
    arg.preventDefault();
  }

  public completedStatus(){
    return COMPLETED;
  }
  private draggedTaskID : number = -1;
  dragStart(taskID : number){
    this.draggedTaskID = taskID;
  }

  private getTask() : ITasksGroupsViewModel | undefined{
    let t = this.rem(this.NotStarted);
    if(!t)
      t = this.rem(this.Started);
    if(!t)
      t = this.rem(this.InProgress);
    if(!t)
      t = this.rem(this.InReview);
    if(!t)
      t = this.rem(this.Completed);
    if(!t)
      t = this.rem(this.Ready);
    return t;
  }

  private rem(items : ITasksGroupsViewModel[]) : ITasksGroupsViewModel | undefined{
    
    let i = - 1;
    let t = items.find( (v : ITasksGroupsViewModel, index : number) => { if( v.Task.Id == this.draggedTaskID) {i = index; return true; } else return false;});    
    if(t)
      items.splice(i,1);

    return t;
  }
//#endregion

//#region Task Commands
  public addTaskLink(){
    
    let selectedTasksIDs = this.Tasks.filter( x => x.Selected).map( x => x.Task.Id);
    this.addLinksForTasks(selectedTasksIDs);
  }

  public addLinksForTasks(selectedTasksIDs : number[]){
    this.dialog.open(LinkTaskToComponent, { data : 
      {
        taskIDs : selectedTasksIDs, 
      }}).afterClosed().toPromise().then(() =>
      {        
      setTimeout(async () => 
      { 
        await this.refresh(); 
      }, 
      500);
      });
  }
  public async addTask(){
    let d = new Date()
    let x = await this.dialog.open(TaskFormComponent, { data : 
      {datetime : d, 
        entity : this.table, 
        entity_id : this.recordID
      }}).afterClosed().toPromise();
    
    setTimeout(async () => 
      { 
        await this.refresh(); 
        console.log('returned' + count); 
      }, 
      500);
    let count = await this.refresh();
  }

  public async editTask(t : ITasksGroupsViewModel){
    let d = new Date()
    let x = await this.dialog.open(TaskFormComponent, { data : 
      {datetime : d, 
        entity : this.table, 
        entity_id : this.recordID,
        task : t.Task
      }}).afterClosed().toPromise();
    
    setTimeout(async () => 
      { 
        await this.refresh(); 
        console.log('returned' + count); 
      }, 
      500);
    let count = await this.refresh();
  }

  public async editEpic(f : IFeature){
    let d = new Date()
    let x = await this.dialog.open(EpicDialogComponent, { data : 
      {datetime : d, 
        epic : f, 
        projectId : f.ProjectID
      }}).afterClosed().toPromise();
    
    setTimeout(async () => 
      { 
        await this.refresh(); 
        console.log('returned' + count); 
      }, 
      500);
    let count = await this.refresh();
  }

  public async deleteTasks(){    
    let selectedTasks = this.Tasks.filter( x => x.Selected);
    for( let t of selectedTasks)
      await this.tasksService.DeleteTask(t.Task);
    setTimeout(async () => 
      { 
        await this.refresh(); 
        console.log('returned' + count); 
      }, 
      500);
    let count = await this.refresh();
  }

  async resetCompletedDate(taskID : number){
    var t = this.Tasks.find( (x) => x.Task.Id == taskID);
    if(t){
      this.Completed.push(t);
      t.Task.DateCompleted = null;
      await this.tasksService.UpdateTask(t.Task);
    }
  }

  public async deleteLinksForTasks(selectedTasksIDs : number[], entity_type : string, entity_id : number){
    await this.taskLinksService.DeleteLinks(selectedTasksIDs, entity_type, entity_id);
  }
//#endregion

  //#region Sprints
  private async refreshSprints(){
    let results = await this.sprintsService.getAllSprintsForPerson();
    let record : ISprint[]= [];
    if(results){
      results.sort((a, b) => new Date(a.StartDate).valueOf() - new Date(b.StartDate).valueOf());
      for(let x of results){
        record.push(this.ToRecord(x));
      }
    }
    this.sprints = record;
    this.sprintID = this.sprints[this.sprints.length-1].Id;
  }
  
  public ToRecord(record : any) : ISprint{
    let g = record as ISprint;
    if(g.Id != undefined){
      return <ISprint>{ Id : g.Id, Description : `${ g.Name}`, StartDate : g.StartDate, EndDate : g.EndDate};
    }

    return <ISprint>{ Id : -1, Name : "UnNamed", Description : `Unspecified`, StartDate : "", EndDate : "", PersonID : 1};
  }

  sprints : ISprint[] = [];

  private filterBySprint(sprintID : number, tasks : ITasksGroupsViewModel[]){
   let ts = tasks.filter( tVM => {
    for(let s of tVM.Sprints)
      if(s.Id == sprintID)
        return true;

    return false;
   });
   return ts;
  }

  private filterByUncommitted( tasks : ITasksGroupsViewModel[]){
    let ts = tasks.filter( tVM => {
      return tVM.Sprints.length == 0;
    });
    return ts;
   }

   public hideCompleted(hide : boolean){
    this.hideComplete = hide;
   }

   public hideComplete : boolean = true;
  //#endregion

  //#region Groups
  public async groupsChanged(groups : IGroupsSelectionVM[]){
    this.groupIDs = [];
    for(let g of groups)
      if(g.isSelected){
        this.groupIDs.push(g.group.Id);
        console.log(this.groupIDs);
      }

    await this.refresh();

  }
  //#endregion
//#region Calculations

public sumEstimate(status : string){
  let tasks = this.filterTasks([...this.Tasks]).filter((value : ITasksGroupsViewModel) => value.Task.Status == status);
  if(tasks.length == 0)
    return 0;
  return tasks.map( (t) => t.Task.Estimate).reduce( (prev, current) => prev + current);
}

public countUnestimated(status: string){
  let tasks = this.filterTasks([...this.Tasks]).filter((value : ITasksGroupsViewModel) => value.Task.Status == status);
  if(tasks.length == 0)
    return 0;
  return tasks.map( (x) => x.Task.Estimate < 1 ? <number>1 : <number>0).reduce((p,c) => p+c);
}

public countAllUnestimated(){
  let tasks = this.filterTasks([...this.Tasks]);
  if(tasks.length == 0)
    return 0;
  return tasks.map( (x) => x.Task.Estimate < 1 ? <number>1 : <number>0).reduce((p,c) => p+c);
}

public sumEstimateAll(){
  let tasks = this.filterTasks([...this.Tasks]);
  if(tasks.length == 0)
    return 0;
  return tasks.map( (t) => t.Task.Estimate).reduce( (prev, current) => prev + current);
}

public countAll(){
  let tasks = this.filterTasks([...this.Tasks]);
  return tasks.length; 
}
public count(status: string){
  let tasks = this.filterTasks([...this.Tasks]).filter((value : ITasksGroupsViewModel) => value.Task.Status == status);
  return tasks.length;
}
//#endregion
}
