import { v4 as uuidv4 } from 'uuid'
import { formatDate } from './dateService.js'

export function verifyState(state) {
    if (state !== "doing" && state !== "done") {
        return "todo"
    }
    return state
}

export function createNewTodo(title, description=null, state="todo", dueDate=null) {
    const newstate = verifyState(state)
    let newtodo = {
        id: uuidv4(),
        title: title,
        description: description,
        state: newstate,
        dueDate: formatDate(dueDate)
    }
    return newtodo
}

export function toCsv( todos ) {
    return [
        [
            "id",
            "title",
            "description",
            "state",
            "dueDate",
            "createdAt",
            "updatedAt"
        ],
        ...todos.map( item => [
            item.id,
            "\"" + item.title + "\"",
            "\"" + item.description + "\"",
            item.state,
            item.dueDate,
            item.createdAt,
            item.updatedAt
        ])
    ].map(e => e.join(",")).join("\n")
}