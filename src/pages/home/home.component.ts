import { CdkContextMenuTrigger, CdkMenu, CdkMenuItem } from '@angular/cdk/menu';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  HostListener,
  inject,
  Signal,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterModule } from '@angular/router';
import { CategoryModel } from '../../interfaces/category-model.interface';
import { DataModel } from '../../interfaces/data-model.interface';
import { FileModel } from '../../interfaces/file-model.interface';
import { LocalStorageService } from '../../services/local-storage.service';
import { SoundService } from '../../services/sound.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-home',
  imports: [
    MatTabsModule,
    RouterModule,
    MatBadgeModule,
    CdkContextMenuTrigger,
    CdkMenu,
    CdkMenuItem,
    MatButtonModule,
    MatListModule,
    MatSidenavModule,
    MatIconModule,
    MatInputModule,
    FormsModule,
    MatMenuModule,
    MatSlideToggleModule,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  searchInput = viewChild<ElementRef<HTMLInputElement>>('inputSearch');
  soundService = inject(SoundService);
  localStorageService = inject(LocalStorageService);
  readonly dialog = inject(MatDialog);
  favouriteItemsSet = signal<Set<number>>(new Set<number>());
  themeService = inject(ThemeService);
  data = signal<DataModel>({
    data: [],
  });

  collator = new Intl.Collator('pl', {
    sensitivity: 'base',
  });

  searchText = signal<string>('');
  selectedCategory = signal<number[]>([-1]);
  filesVisible: Signal<FileModel[]> = computed(() => {
    return this.filterSounds();
  });

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    const isCtrlK =
      (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
    if (isCtrlK) {
      event.preventDefault();
      this.searchInput()?.nativeElement.focus();
    }
  }

  categoryChanged() {
    this.searchText.set('');
  }

  constructor() {
    this.favouriteItemsSet.set(
      new Set(this.localStorageService.getItem('favouriteItems')),
    );
    this.soundService.getFiles().subscribe((data) => {
      console.log(data);
      this.data.set(data);
    });

    effect(() => {
      if (this.searchText()) {
        this.selectedCategory.set([-1]);
      }
    });
  }

  playSound(path: string) {
    this.soundService.playSound(path).subscribe();
  }

  filterSounds(): FileModel[] {
    if (!this.data().data) {
      return [];
    }

    const selectedCat = this.selectedCategory().length
      ? this.selectedCategory()[0]
      : -1;
    const categories: CategoryModel[] = [];
    if (selectedCat >= 0) {
      const category = this.data().data.find((x) => x.id === selectedCat);
      if (category) categories.push(category);
    } else {
      categories.push(...this.data().data);
    }

    return categories
      .flatMap((x) => x.choices)
      .filter((x) => this.includesInsensitive(x.name, this.searchText()));
  }

  addToFavourites(fileId: number) {
    const items: number[] =
      this.localStorageService.getItem('favouriteItems') || [];
    this.localStorageService.setItem('favouriteItems', [...items, fileId]);
    const set = this.favouriteItemsSet();
    set.add(fileId);
  }

  removeFromFavourites(fileId: number) {
    const items: number[] =
      this.localStorageService.getItem('favouriteItems') || [];
    const newItems = items.filter((x) => x !== fileId);
    this.localStorageService.setItem('favouriteItems', newItems);
    const set = this.favouriteItemsSet();
    set.delete(fileId);
  }

  private normalize(text: string) {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ł/g, 'l');
  }

  private includesInsensitive(text: string, query: string) {
    return this.normalize(text).includes(this.normalize(query));
  }
}
