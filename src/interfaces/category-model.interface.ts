import { FileModel } from "./file-model.interface";

export interface CategoryModel {
    name: string,
    id: number,
    choices: FileModel[]
}