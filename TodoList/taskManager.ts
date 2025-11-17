import * as readline from "readline/promises";
import { Task } from './task.js'; // Importa la clase Task
import { Status, Difficulty } from './types.js'; // Importa los tipos (necesarios dentro de TaskManager)


export class TaskManager { // Añadir 'export'
    private tasks: Task[]; 
    private rl: readline.Interface;

    constructor(rl: readline.Interface) {
        this.rl = rl;
        // La inicialización de tareas usa la clase Task que acabas de importar
        this.tasks = [
            new Task(
                "Aprender Node.js",
                "Revisar documentación y practicar ejemplos",
                "pendiente",
                "facil"
            ),
            new Task(
                "Aprender Java",
                "Revisar documentación y practicar ejemplos",
                "en progreso",
                "medio"
            ),
            new Task(
                "Aprender Typescript",
                "Revisar documentación y practicar ejemplos",
                "completado",
                "dificil"
            ),
        ];
    }

    private async getStringInput(message: string): Promise<string> {
        let input: string;
        const MAX_LENGTH = 500;

        while (true) {
            input = await this.rl.question(message);
            // Mantenemos la lógica de validación original
            let trimmedInput = input.trim();
            
            // Permitimos "" si no es en una entrada estricta (usamos el input original)
            if (trimmedInput === "" && input !== " ") { 
                if (input.trim() === "") {
                    console.log("ERROR: No puedes dejarlo vacío.");
                } else {
                    return input; 
                }
            } else if (input.length > MAX_LENGTH) {
                console.log("ERROR: La entrada es demasiado larga.");
            }
            else {
                return input;
            }
        }
    }
    
    private async getMenuNumber(message: string): Promise<number> {
        let input: string = await this.rl.question(message);
        let number = Number(input);

        if (isNaN(number) || !Number.isInteger(number)) {
            console.log("ERROR: La opcion ingresada no es valida, debes ingresar un numero entero.");
            return this.getMenuNumber(message); 
        } else {
            return number;
        }
    }

    // --- Métodos de Visualización y Listado ---

    private async showTaskDetails(selectedTask: Task): Promise<void> {
        let exit: boolean = false;

        do {
            console.clear();
            console.log(selectedTask.getDetails()); 

            let option = await this.getStringInput("Presiona E para editar o 0 para volver: ");

            switch(option.toUpperCase()) {
                case "E":
                    await this.editTask(selectedTask); 
                    break;
                case "0":
                    exit = true;
                    break;
                default:
                    console.log("Opción inválida.");
                    break;
            }
        } while (!exit);
    }
    
    private async listTasksByStatus(status: Status | "all", title: string, tasksToList: Task[] = this.tasks): Promise<void> {
        console.clear();
        
        let filteredTasks: Task[];
        
        if (status === "all") {
            filteredTasks = tasksToList;
        } else {
            filteredTasks = tasksToList.filter(task => task.status === status);
        }

        if (filteredTasks.length === 0) {
            console.log(`\nNo tienes tareas ${title.toLowerCase()} registradas.\n`);
            return;
        }

        console.log(`\nEstas son tus tareas ${title.toLowerCase()}.\n`);

        filteredTasks.forEach((task: Task, index: number) => {
            console.log(`${index + 1}. ${task.title}`);
        });

        let userInput: number = await this.getMenuNumber("\nIngresa el número de la tarea para ver detalles, o 0 para volver: ");
        if (userInput === 0) return;

        if (userInput >= 1 && userInput <= filteredTasks.length) {
            const selectedTask: Task = filteredTasks[userInput - 1]!;
            await this.showTaskDetails(selectedTask); 
        } else {
            console.log("Opción inválida. Intenta de nuevo.");
            await this.listTasksByStatus(status, title, tasksToList); 
        }
    }

    // Métodos específicos de listado
    private async listAllTasks(): Promise<void> {
        await this.listTasksByStatus("all", "Todas", this.tasks);
    }
    private async listPendingTasks(): Promise<void> {
        await this.listTasksByStatus("pendiente", "Pendientes", this.tasks);
    }
    private async listInProgressTasks(): Promise<void> {
        await this.listTasksByStatus("en progreso", "En curso", this.tasks);
    }
    private async listCompletedTasks(): Promise<void> {
        await this.listTasksByStatus("completado", "Completadas", this.tasks);
    }
    
    public async showViewTasksMenu(): Promise<void> {
        let exit: boolean = false;
        do {
            console.clear();
            let tasksMenu: number = await this.getMenuNumber(`¿Qué tareas deseas ver?

[1] Todas
[2] Pendientes
[3] En curso
[4] Terminada
[0] Volver

Ingresa una opción: `);

            switch (tasksMenu) {
                case 1:
                    await this.listAllTasks();
                    break;
                case 2:
                    await this.listPendingTasks();
                    break;
                case 3:
                    await this.listInProgressTasks();
                    break;
                case 4:
                    await this.listCompletedTasks();
                    break;
                case 0:
                    console.log("Volviendo al menú principal");
                    exit = true;
                    break;
                default:
                    console.log("Opción inválida.");
                    break;
            }
        } while (!exit);
    }

    // --- Métodos de Edición ---

    private async editTask(selectedTask: Task): Promise<void> {
        console.clear();
        console.log(`Estas editando la tarea: ${selectedTask.title}`);

        await this.editTitle(selectedTask);
        await this.editDescription(selectedTask);
        await this.editStatus(selectedTask);
        await this.editDifficulty(selectedTask);
        await this.editDueDate(selectedTask);

        selectedTask.updateEditTime(); 
        console.log("¡Tarea guardada!");
    }

    private async editTitle(selectedTask: Task): Promise<void> {
        console.clear();
        const input: string = await this.getStringInput(
            "1. Ingresa un nuevo título (deja en blanco para mantenerlo, espacio para borrar): "
        );

        if (input === "") {
            // Mantener título actual
        } else if (input === " ") {
            selectedTask.title = "";
        } else {
            selectedTask.title = input;
        }
    }

    private async editDescription(selectedTask: Task): Promise<void> {
        console.clear();
        const input: string = await this.getStringInput(
            "2. Ingresa una nueva descripción (deja en blanco para mantenerla, espacio para borrar): "
        );

        if (input === "") {
            // Mantener descripción actual
        } else if (input === " ") {
            selectedTask.description = "";
        } else {
            selectedTask.description = input;
        }
    }

    private async editStatus(selectedTask: Task): Promise<void> {
        console.clear();
        const editStatus: string = (
            await this.getStringInput(
                `3. Ingresa un nuevo estado:
- pendiente
- en progreso
- completado
Ingresa uno: `
            )
        ).toLowerCase();

        switch (editStatus) {
            case "":
                break; 
            case " ":
                selectedTask.status = "" as Status;
                break;
            case "pendiente":
            case "en progreso":
            case "completado":
                selectedTask.status = editStatus as Status;
                break;
            default:
                console.log("Has ingresado un estado inválido. Manteniendo el estado anterior.");
                break;
        }
    }

    private async editDifficulty(selectedTask: Task): Promise<void> {
        console.clear();
        const editDifficulty: string = (
            await this.getStringInput(
                `4. Ingresa una nueva dificultad:
- facil
- medio
- dificil
Ingresa uno: `
            )
        ).toLowerCase();

        switch (editDifficulty) {
            case "":
                break; 
            case " ":
                selectedTask.difficulty = "" as Difficulty;
                break;
            case "facil":
            case "medio":
            case "dificil":
                selectedTask.difficulty = editDifficulty as Difficulty;
                break;
            default:
                console.log("Has ingresado una dificultad inválida. Manteniendo la dificultad anterior.");
                break;
        }
    }

    private async editDueDate(selectedTask: Task): Promise<void> {
        const input: string = await this.getStringInput(
            `5. Ingresa nueva fecha de vencimiento (dd/mm/yyyy)
deja en blanco para mantenerla, o escribe un espacio para borrar: `
        );

        if (input === "") {
            return; 
        } else if (input === " ") {
            selectedTask.dueDate = null;
            return;
        } else {
            const parts: string[] = input.split("/");
            if (parts.length === 3) {
                const day: number = parseInt(parts[0]!, 10);
                const month: number = parseInt(parts[1]!, 10) - 1; 
                const year: number = parseInt(parts[2]!, 10);
                const newDate: Date = new Date(year, month, day);

                if (!isNaN(newDate.getTime())) {
                    selectedTask.dueDate = newDate;
                } else {
                    console.log("Fecha inválida. Debe ser un día válido.");
                }
            } else {
                console.log("Formato incorrecto. Usa dd/mm/yyyy.");
            }
        }
    }

    // --- Métodos de Búsqueda ---
    
    private searchTasksByTitle(searchTerm: string): Task[] {
        // Accede a this.tasks, ya no usa la variable global
        return this.tasks.filter(task =>
            task.title.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    public async showSearchTaskMenu(): Promise<void> {
        console.clear();
        const searchTerm: string = await this.getStringInput( // Usa this.getStringInput
            "Ingresa el título o parte del título a buscar (o deja en blanco para volver): "
        );
    
        if (searchTerm === "") {
            return;
        }
    
        const results: Task[] = this.searchTasksByTitle(searchTerm); // Usa this.searchTasksByTitle
    
        if (results.length === 0) {
            console.log("\nNo se encontraron tareas que coincidan con tu búsqueda.\n");
            return;
        }
    
        console.log("\nTareas encontradas:\n");
    
        results.forEach((task: Task, index: number) => {
            console.log(`${index + 1}. ${task.title}`);
        });
    
        const userInput: number = await this.getMenuNumber( // Usa this.getMenuNumber
            "\nIngresa el número de la tarea para ver detalles, o 0 para volver: "
        );
    
        if (userInput === 0) return;
    
        if (userInput >= 1 && userInput <= results.length) {
            const selectedTask: Task = results[userInput - 1]!;
            await this.showTaskDetails(selectedTask); // Usa this.showTaskDetails
        } else {
            console.log("Opción inválida. Intenta de nuevo.");
            await this.showSearchTaskMenu();
        }
    }
    
    // --- Métodos para Agregar Tareas ---
    
    private async getDueDateInput(): Promise<Date | null> {
        while (true) {
            const input: string = await this.getStringInput( // Usa this.getStringInput
                "Ingresa la fecha de vencimiento (dd/mm/yyyy), deja en blanco para no ponerla: "
            );
    
            if (input === "" || input === " ") {
                return null; 
            } else {
                const parts: string[] = input.split("/");
                if (parts.length === 3) {
                    const day: number = parseInt(parts[0]!, 10);
                    const month: number = parseInt(parts[1]!, 10) - 1; 
                    const year: number = parseInt(parts[2]!, 10);
    
                    const nuevaFecha: Date = new Date(year, month, day);
    
                    if (!isNaN(nuevaFecha.getTime())) {
                        return nuevaFecha; 
                    } else {
                        console.log("Fecha inválida, intenta nuevamente.");
                    }
                } else {
                    console.log("Formato incorrecto. Usa dd/mm/yyyy.");
                }
            }
        }
    }
    
    private addNewTask(newTask: Task): void {
        this.tasks.push(newTask); // Accede a this.tasks
        console.log("\n✅ Tarea agregada correctamente.\n");
    }
    
    public async showAddTaskMenu(): Promise<void> {
        console.clear();
        console.log("\n--- Agregar nueva tarea ---\n");
    
        const title: string = await this.getStringInput("Título: "); // Usa this.getStringInput
        const description: string = await this.getStringInput("Descripción: "); 
        
        const status: Status = (await this.getStringInput(`
Estado:
- pendiente
- en progreso
- completado
Ingresa uno: `)) as Status;
    
        const difficulty: Difficulty = (await this.getStringInput(`
Dificultad:
- facil
- medio
- dificil
Ingresa uno: `)) as Difficulty;
    
        const dueDate: Date | null = await this.getDueDateInput(); // Usa this.getDueDateInput
    
        // Crea una instancia de Task directamente
        const newTask = new Task(title, description, status, difficulty, dueDate);
    
        this.addNewTask(newTask); // Usa this.addNewTask
    }

    // --- Menú Principal (Punto de entrada) ---
    
    public async showMainMenu(): Promise<void> {
        let exit: boolean = false;
        do {
            console.clear();
            let mainMenu: number = await this.getMenuNumber(`¡Hola Olivia!

¿Qué deseas hacer hoy?

[1] Ver mis tareas
[2] Buscar mis tareas
[3] Agregar una tarea
[4] Salir

Ingresa una opción: `);

            switch (mainMenu) {
                case 1:
                    await this.showViewTasksMenu();
                    break;
                case 2:
                    await this.showSearchTaskMenu();
                    break;
                case 3:
                    await this.showAddTaskMenu();
                    break;
                case 4:
                    console.log("¡Adiós!");
                    this.rl.close();
                    exit = true;
                    break;
                default:
                    console.log("ERROR: La opción ingresada no se encuentra en el rango de opciones validas.");
                    break;
            }
        } while (!exit);
    }
}