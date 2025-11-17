// task.ts

import { Status, Difficulty } from './types.js';

// ----------------------------------------------------------------------
// Clase Task: Modelo de Datos
// ----------------------------------------------------------------------

export class Task { // Añadir 'export'
    public title: string;
    public description: string;
    public status: Status;
    public difficulty: Difficulty;
    public createdAt: Date;
    public dueDate: Date | null;
    public lastEdited: Date | null; 

    constructor(
        title: string,
        description: string,
        status: Status,
        difficulty: Difficulty,
        dueDate: Date | null = null 
    ) {
        this.title = title;
        this.description = description;
        this.status = status;
        this.difficulty = difficulty;
        this.createdAt = new Date(); 
        this.dueDate = dueDate;
        this.lastEdited = null;
    }

    public getDetails(): string {
        return `
Título: ${this.title || "Sin título"}
Descripción: ${this.description || "Sin descripción"}
Estado: ${this.status || "Sin estado"}
Dificultad: ${this.difficulty || "Sin dificultad"}
Creada el: ${this.createdAt.toLocaleString()}
Vencimiento: ${this.dueDate ? this.dueDate.toLocaleString() : "Sin fecha"}
Última edición: ${this.lastEdited ? this.lastEdited.toLocaleString() : "Nunca"}
        `;
    }
    
    public updateEditTime(): void {
        this.lastEdited = new Date();
    }
}