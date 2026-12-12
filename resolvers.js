import { getAllTodos, getTodoById, getTodosByState, addTodo, updateTodo, deleteTodo } from './databases/todosdb.js'
import { login } from './services/authServices.js'

export const resolvers = {
    Query: {
        getAllTodos: (parent, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return getAllTodos()
        },
        getAllTodosCSV: (parent, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return getAllTodos("text/csv")
        },
        getTodoById: (_, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return getTodoById(args.id)
        },
        getTodosByState: (_, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return getTodosByState(args.state)
        }
    },
    Mutation: {
        login: (_, { username, password }) => login(username, password),
        addTodo: (_, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return addTodo(args)
        },
        updateTodo: (_, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return updateTodo(args)
        },
        deleteTodo: (_, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return deleteTodo(args.id)
        }
    }
}