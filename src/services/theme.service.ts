import { inject, Injectable } from '@angular/core';
import { LocalStorageService } from './local-storage.service';

@Injectable({ providedIn: 'root' })
export class ThemeService {
    private dark = false;
    localStorageService = inject(LocalStorageService);

    constructor() {
        this.dark = this.localStorageService.getItem('darkMode') || false;

    }

    toggleTheme(): void {
        this.dark = !this.dark;
        this.setDarkMode()
    }

    setColorTheme(colorClass: string) {
        const list = [...document.body.classList];
        list.forEach(className => {
            if (className.endsWith('theme')) {
                document.body.classList.remove(className);
            }
        });
        document.body.classList.add(colorClass);
    }

    setDarkMode() {
        document.body.classList.toggle('dark-mode', this.dark);
    }

    initColorTheme() {
        const colorClass = this.localStorageService.getItem<string>('colorClass');
        if (colorClass) {
            document.body.classList.add(colorClass);
        }
    }
}