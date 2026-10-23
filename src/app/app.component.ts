import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SoundService } from '../services/sound.service';

type ThemeName =
  | 'red-theme'
  | 'azure-theme'
  | 'green-theme'
  | 'yellow-theme'
  | 'cyan-theme'
  | 'magenta-theme'
  | 'orange-theme';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    MatTabsModule,
    MatIconModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatMenuModule,
    FormsModule,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  darkMode = false;
  activeTheme: ThemeName = 'azure-theme';

  soundService = inject(SoundService);

  readonly themes: ThemeName[] = [
    'red-theme',
    'azure-theme',
    'green-theme',
    'yellow-theme',
    'cyan-theme',
    'magenta-theme',
    'orange-theme',
  ];

  ngOnInit(): void {
    const savedTheme = localStorage.getItem('app-theme') as ThemeName | null;
    const savedDarkMode = localStorage.getItem('app-dark-mode');

    if (savedTheme && this.themes.includes(savedTheme)) {
      this.activeTheme = savedTheme;
    }

    this.darkMode = savedDarkMode === 'true';
    this.applyTheme(this.activeTheme);
    this.applyDarkMode(this.darkMode);
  }

  updateLocalStorage(value: boolean): void {
    this.darkMode = value;
    localStorage.setItem('app-dark-mode', String(value));
    this.applyDarkMode(value);
  }

  setTheme(theme: ThemeName): void {
    this.activeTheme = theme;
    localStorage.setItem('app-theme', theme);
    this.applyTheme(theme);
  }

  refreshData(): void {
    this.soundService.refreshData();
  }

  private applyDarkMode(enabled: boolean): void {
    document.body.classList.toggle('dark-mode', enabled);
    document.body.classList.toggle('light-mode', !enabled);
  }

  private applyTheme(theme: ThemeName): void {
    document.body.classList.remove(...this.themes);
    document.body.classList.add(theme);
  }
}
