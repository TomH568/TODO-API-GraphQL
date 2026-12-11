import { v4 as uuidv4 } from 'uuid'
import { formatDate } from './dateService.js'

export function verifyState(state) {
    if (state !== "doing" && state !== "done") {
        state = "todo"
    }
    return state
}

export function createNewTodo(title, description=null, state, dueDate=null) {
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
            "state",
            "dueDate",
            "createdAt",
            "modifiedAt"
        ],
        ...todos.map( item => [
            item.id,
            "\"" + item.title + "\"",
            "\"" + item.description + "\"",
            item.state,
            item.dueDate,
            item.createdAt,
            item.modifiedAt
        ])
    ].map(e => e.join(",")).join("\n")
}