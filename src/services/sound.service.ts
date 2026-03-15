import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { map, Observable, of, tap } from "rxjs";
import { DataModel } from "../interfaces/data-model.interface";
import { FileModel } from "../interfaces/file-model.interface";
import { LocalStorageService } from "./local-storage.service";

@Injectable({
    providedIn: 'root'
})
export class SoundService {
    private client = inject(HttpClient);
    private localStorage = inject(LocalStorageService);

    public playSound(path: string) {
        return this.client.post('/api/play', {
            path
        });
    }

    private getRawData(): Observable<Object> {
        const soundFiles: DataModel = this.localStorage.getItem('data')!;
        if (soundFiles) return of(soundFiles);
        return this.client.get<Object>('/api/data').pipe(tap(data => {
            this.localStorage.setItem('data', data);
        }));
    }


    public getFiles(): Observable<DataModel> {
        return this.getRawData().pipe(map(x => this.convert(x)
        ));
    }

    private convert(data: any): DataModel {

        let id = 0;
        let fileId = 0;
        const model: DataModel = {
            data: []
        };


        Object.keys(data).forEach(category => {
            const categoryModel = data[category];
            const itemName = categoryModel.name;
            const choices: FileModel[] = [];

            Object.keys(categoryModel.choices).forEach(file => {
                const fileModel = categoryModel.choices[file];
                const path = fileModel.path;
                const name = fileModel.name;

                choices.push({
                    path,
                    name,
                    id: fileId++
                });
            })

            model.data.push({
                name: itemName,
                id: id++,
                choices
            })
        })

        model.data.unshift({
            id: -1,
            name: 'All',
            choices: []
        });
        return model;
    }

    private getFavourites(): Observable<FileModel[]> {
        return this.getRawData().pipe(map(data => {
            const model: FileModel[] = [];
            let id = 0;
            Object.keys(data).forEach(category => {
                const categoryModel = (data as any)[category];

                Object.keys(categoryModel.choices).forEach(file => {
                    const fileModel = categoryModel.choices[file];
                    const path = fileModel.path;
                    const name = fileModel.name;

                    model.push({
                        name,
                        path,
                        id: id++,
                    })
                });
            });

            return model;
        }));
    }

    public getFavouriteSounds() {
        return this.getFavourites();
    }

    public refreshData() {
        this.client.get<Object>('/api/data').subscribe(data => {
            this.localStorage.setItem('data', data);
        });
    }
}