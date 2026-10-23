import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FileModel } from '../../interfaces/file-model.interface';
import { SoundService } from '../../services/sound.service';
import { CdkContextMenuTrigger, CdkMenu, CdkMenuItem } from '@angular/cdk/menu';
import { LocalStorageService } from '../../services/local-storage.service';

@Component({
  selector: 'app-favourites',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatButtonModule,
    CdkContextMenuTrigger,
    CdkMenu,
    CdkMenuItem,
  ],
  templateUrl: './favourites.component.html',
  styleUrl: './favourites.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FavouritesComponent implements OnInit {
  private readonly soundService = inject(SoundService);
  private readonly localStorageService = inject(LocalStorageService);
  protected readonly data = signal<FileModel[]>([]);

  ngOnInit(): void {
    this.soundService.getFavouriteSounds().subscribe((data) => {
      const favouriteItemIds = (this.localStorageService.getItem(
        'favouriteItems',
      ) || []) as number[];
      const filteredItems = data.filter((x) => favouriteItemIds.includes(x.id));
      this.data.set(filteredItems);
    });
  }

  removeFromFavourites(fileId: number) {
    const items: number[] =
      this.localStorageService.getItem('favouriteItems') || [];
    const newItems = items.filter((x) => x !== fileId);
    this.localStorageService.setItem('favouriteItems', newItems);
    this.ngOnInit();
  }

  playSound(path: string) {
    this.soundService.playSound(path).subscribe();
  }
}
