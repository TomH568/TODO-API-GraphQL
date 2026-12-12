import { describe, it, mock, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import '../config.js'
import { verifyState, createNewTodo, toCsv } from '../services/todosService.js'
import { formatDate } from '../services/dateService.js'

let mockUser = null

beforeEach (() => {
    mockUser = null
})

mock.module('../databases/authdb.js', {
    exports: {
        getAuthUser: async () => mockUser
    }
})

const { verifyToken } = await import('../services/tokenService.js')
const SECRET = process.env.JWT_ACCESS_SECRET

if(!SECRET) {
    throw new Error('JWT_ACCESS_SECRET is missing')
}

describe('verifyToken', () => {
    it('returns null when authorization header is missing', async () => {
        const result = await verifyToken(null)

        assert.equal(result, null)
    })

    it('returns null for an invalid JWT token', async () => {
        const result = await verifyToken('Bearer invalid-token')

        assert.equal(result, null)
    })

    it('returns null when the user does not exist', async () => {
        mockUser = null

        const token = jwt.sign( {username: 'testuser'}, SECRET)
        const result = await verifyToken(`Bearer ${token}`)

        assert.equal(result, null)
    })

    it('returns username for a valid token and existing user', async () => {
        mockUser = {
            username: 'testuser',
            password: 'hashed-password'
        }

        const token = jwt.sign( {username: 'testuser'}, SECRET)
        const result = await verifyToken(`Bearer ${token}`)

        assert.equal(result, 'testuser')
    })

})

const testTodo = {
    "id": "dc70a967-7b2f-46a6-9e1a-bf29b4d430fb",
    "title": "Study REST APIs",
    "description": "Read a dissertation by Roy Fielding",
    "state": "todo",
    "dueDate": "1797285600000",
    "createdAt": "1796722121000",
    "updatedAt": "1796722121000"
}

describe('todosService', () => {
    it('verifyState returns "doing" or "done" with same as inputs, otherwise returns "todo"', async () => {
        assert.deepStrictEqual(verifyState("doing"), "doing")
        assert.deepStrictEqual(verifyState("done"), "done")
        assert.deepStrictEqual(verifyState("todo"), "todo")
        assert.deepStrictEqual(verifyState(null), "todo")
    })

    it('createNewTodo returns id, title, description, state and dueDate only requiring a title', async () => {
        const test1Todo = createNewTodo("Title")
        
        assert.ok(test1Todo.id !== undefined && test1Todo.id !== null)
        assert.deepStrictEqual(test1Todo.title, "Title")
        assert.deepStrictEqual(test1Todo.description, null)
        assert.deepStrictEqual(test1Todo.state, "todo")
        assert.deepStrictEqual(test1Todo.dueDate, null)
    })

    it('toCsv returns the Todo item in csv format', async () => {
        const csv = toCsv([testTodo])

        assert.ok(typeof csv === "string")

        const dataArray = csv.split(",")

        assert.deepStrictEqual(dataArray[0], "id")
        assert.deepStrictEqual(dataArray[1], "title")
        assert.deepStrictEqual(dataArray[2], "description")
        assert.deepStrictEqual(dataArray[3], "state")
        assert.deepStrictEqual(dataArray[4], "dueDate")
        assert.deepStrictEqual(dataArray[5], "createdAt")
    })
})

describe('dateService', () => {
    it('formatDate returns null with null or incorrect input, otherwise a date in MariaDB compatible format', async () => {
        assert.deepStrictEqual(formatDate(null), null)
        assert.deepStrictEqual(formatDate("Tomorrow"), null)
        assert.deepStrictEqual(formatDate("1800396000000"), "2027-01-20 00:00:00")
        assert.deepStrictEqual(formatDate("2027-01-20 00:00:00"), "2027-01-20 00:00:00")
    })
})