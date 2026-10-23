import { Routes } from '@angular/router';
import { HomeComponent } from '../pages/home/home.component';
import { FavouritesComponent } from '../pages/favourites/favourites.component';

export const routes: Routes = [
  {
    component: HomeComponent,
    path: 'home',
  },
  {
    component: FavouritesComponent,
    path: 'favourites',
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },
];
