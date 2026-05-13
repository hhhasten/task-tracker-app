import type { IssueResponse } from "./types";

export const defaultTasks: IssueResponse[] = [
    { id: 1, title: "Настроить Tailwind", description: "Базовая настройка стилей и темы проекта", status: "todo", order: 1000 },
    { id: 2, title: "Разобраться с Dnd-kit", description: "Для перетаскивания карточек", status: "todo", order: 2000 },
    { id: 3, title: "Сделать канбан доску", description: "Без бэка пока что", status: "in-progress", order: 1000 },
    { id: 4, title: "Написать API эндпоинты", description: "REST API для задач и досок", status: "todo", order: 3000 },
    { id: 5, title: "Добавить авторизацию", description: "JWT токены и логин", status: "todo", order: 4000 },
    { id: 6, title: "Настроить базу данных", description: "PostgreSQL + миграции", status: "in-progress", order: 2000 },
    { id: 7, title: "Деплой на сервер", description: "Docker + CI/CD пайплайн", status: "done", order: 1000 },
    { id: 8, title: "Написать тесты", description: "Unit и интеграционные тесты", status: "done", order: 2000 },
];