import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { AllTrips } from './pages/all-trips/all-trips';
import { TripDetails } from './pages/trip-details/trip-details';
import { TripForm } from './pages/trip-form/trip-form';
import { NotFound } from './pages/not-found/not-found';
import { MyTrips } from './pages/my-trips/my-trips';
import { Login } from './pages/login/login';
import { Reports } from './pages/reports/reports';
import { Register } from './pages/register/register';

export const routes: Routes = [
    // כתובת ריקה - מעבר לרשימת הטיולים
    { path: '', redirectTo: 'home/all-trips', pathMatch: 'full' },
    // Home - דף המעטפת, הדפים הפנימיים מוצגים בתוכו
    {
        path: 'home', component: Home,
        children: [
            { path: '', redirectTo: 'all-trips', pathMatch: 'full' },
            { path: 'all-trips', component: AllTrips },
            { path: 'trip-details/:id', component: TripDetails },
            { path: 'my-trips', component: MyTrips },
            { path: 'add-trip', component: TripForm },
            { path: 'edit-trip/:id', component: TripForm },
            { path: 'reports', component: Reports },
        ],
    },
    { path: 'login', component: Login },
    { path: 'register', component: Register },

    // כל כתובת שלא קיימת - "הדף לא נמצא" (חייב להיות אחרון!)
    { path: '**', component: NotFound },
];
