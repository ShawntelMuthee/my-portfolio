import { Routes } from '@angular/router';
import { PortfolioComponent } from './portfolio/portfolio.component';
import { ProjectDetailComponent } from './project-detail/project-detail.component';

export const routes: Routes = [
  { path: 'works/:id', component: ProjectDetailComponent },
  { path: 'works', component: PortfolioComponent, pathMatch: 'full' },
  { path: '**', redirectTo: '' }
];
