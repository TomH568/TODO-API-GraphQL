
// Import Node.js assertion library.
// Used to check whether actual results match expected results.
import assert from 'node:assert/strict'

// Import spawn to start another Node.js process.
// In this case, it starts the API server (app.js).
import { spawn } from 'node:child_process'

// Import once to wait for a single event.
// Here, we use it to wait until the server process exits.
import { once } from 'node:events'

// Import Supertest.
// Supertest allows us to send HTTP requests to our API
// without manually using fetch() or an HTTP client.
import request from 'supertest'

// Import test lifecycle functions from Node.js test runner.
import { describe, it, before, after } from 'node:test'
import { deepStrictEqual, strictEqual } from 'node:assert'


// The address where our GraphQL API is expected to run.
const API_URL = 'http://localhost:4000'

// This variable will hold the server process we start.
let serverProcess


// Create a test suite named "GraphQL API".
describe('GraphQL API', () => {

    // before() runs once before the tests in this suite.
    // We use it to start the API server.
    before(async () => {

        // Start app.js as a separate Node.js process.
        serverProcess = spawn('node', ['./app.js'], {
            // Display the server's output in the current terminal.
            stdio: 'inherit'
        })

        // Initially, we assume the server is not ready.
        let ready = false

        // Try up to 30 times to connect to the server.
        for (let i = 0; i < 30; i++) {

            try {
                // Send an HTTP POST request to the API.
                // The GraphQL query checks whether the server responds.
                await request(API_URL)
                    .post('/')
                    .send({ query: '{ __typename }' })

                // If the request succeeds, the server is ready.
                ready = true
                break

            } catch {
                // If the server is not ready yet, wait 500 milliseconds.
                await new Promise(resolve =>
                    setTimeout(resolve, 500)
                )
            }
        }

        // If the server never became ready, stop the test suite.
        if (!ready) {
            throw new Error('API server did not start')
        }
    })

    let accessToken; // global variable to store the access token for authorization
    let testId; // global variable to store the test todo item id

    it('Login should return username, access token and time remaining', async () => {
        const response = await request(API_URL)
            .post('/')
            .send({
                query: `
                    mutation login($username: String!, $password: String!) {
                        login(username: $username, password: $password) {
                            username
                            access_token
                            token_type
                            expires_in
                        }
                    }
                `,
                variables: {
                    username:  "jk",
                    password: "sala"
                }
            })
            .expect(200)
        const data = response.body.data.login
        // const data = JSON.parse(response.res.text).data.login
        // console.log(response.body)
        assert.deepStrictEqual(data.username, "jk")
        assert.deepStrictEqual(data.token_type, "Bearer")
        assert.deepStrictEqual(data.expires_in, "1h")
        
        accessToken = "Bearer " + data.access_token
        // console.log("Response code:", response.res.statusCode)
        // console.log("Response content: ", response.res.text)
    })
    
    it('GetAllTodos should return a list of all Todo items', async () => {
        // console.log("Access token:", accessToken)
        const response = await request(API_URL)
            .post('/')
            .set('Authorization', accessToken)
            .send({
                query: `
                    query GetAllTodos {
                        getAllTodos {
                            id
                            title
                            description
                            state
                            dueDate
                            createdAt
                            updatedAt
                        }
                    }
                `
            })
            .expect(200)
        
        const data = response.body.data.getAllTodos
        assert.ok(Array.isArray(data))
        assert.ok(data.length > 0) // assuming someone hasn't deleted everything

        // testing that the objects are Todo objects
        assert.ok(data[0].id !== undefined)
        assert.ok(data[0].title !== undefined)
        assert.ok(data[0].description !== undefined)
        assert.ok(data[0].state !== undefined)
        assert.ok(data[0].state === "todo" || data[0].state === "doing" || data[0].state === "done") // someone could change this, so testing all 3
        assert.ok(data[0].dueDate !== undefined)
        assert.ok(data[0].createdAt !== undefined)
        assert.ok(data[0].updatedAt !== undefined)
    })

    it('GetAllTodosCSV should return Todo items in text/csv', async () => {
        const response = await request(API_URL)
            .post('/')
            .set('Authorization', accessToken)
            .send({
                query: `
                    query GetAllTodosCSV {
                        getAllTodosCSV {
                        }
                    }
                `
            })
            .expect(200)
        
        const data = response.body.data.getAllTodosCSV

        assert.ok(typeof data === "string")
        assert.ok(data.length > 0)
        
        const dataarray = data.split(",")

        assert.deepStrictEqual(dataarray[0], "id")
        assert.deepStrictEqual(dataarray[1], "title")
        assert.deepStrictEqual(dataarray[2], "description")
        assert.deepStrictEqual(dataarray[3], "state")
        assert.deepStrictEqual(dataarray[4], "dueDate")
        assert.deepStrictEqual(dataarray[5], "createdAt")
        assert.deepStrictEqual(dataarray[6], "updatedAt")
    })

    it('GetTodosByState should return a list of all Todo items with the selected state', async () => {
        const response = await request(API_URL)
            .post('/')
            .set('Authorization', accessToken)
            .send({
                query: `
                    query GetTodosByState($state: State!) {
                        getTodosByState(state: $state) {
                            id
                            title
                            description
                            state
                            dueDate
                            createdAt
                            updatedAt
                        }
                    }
                `,
                variables: {
                    state:  "todo"
                }
            })
            .expect(200)
        
        const data = response.body.data.getTodosByState
        assert.ok(Array.isArray(data))
        assert.ok(data.length > 0) // assuming someone hasn't deleted everything with state 'todo'

        // testing that the objects are Todo objects with state "todo"
        assert.ok(data[0].id !== undefined)
        assert.ok(data[0].title !== undefined)
        assert.ok(data[0].description !== undefined)
        assert.ok(data[0].state === "todo")
        assert.ok(data[0].dueDate !== undefined)
        assert.ok(data[0].createdAt !== undefined)
        assert.ok(data[0].updatedAt !== undefined)
    })

    it('AddTodo should add a new todo item to the database and return it', async () => {
        const response = await request(API_URL)
            .post('/')
            .set('Authorization', accessToken)
            .send({
                query: `
                    mutation AddTodo($title: String!, $description: String, $state: State, $dueDate: String) {
                        addTodo(title: $title, description: $description, state: $state, dueDate: $dueDate) {
                            id
                            title
                            description
                            state
                            dueDate
                        }
                    }
                `,
                variables: {
                    title: "TestTodoPleaseIgnore",
                    state:  "doing",
                    dueDate: "1797299900000"
                }
            })
            .expect(200)
        
        const data = response.body.data.addTodo
        assert.ok(typeof data === "object")

        // testing that the objects are Todo objects with state "todo"
        assert.ok(data.id !== undefined)
        assert.deepStrictEqual(data.title, "TestTodoPleaseIgnore")
        assert.ok(data.description == null)
        assert.ok(data.state === "doing")
        assert.ok(data.dueDate !== undefined)
        testId = data.id

        const newresponse = await request(API_URL)
            .post('/')
            .set('Authorization', accessToken)
            .send({
                query: `
                    query GetAllTodos {
                        getAllTodos {
                            id
                            title
                            description
                            state
                            dueDate
                            createdAt
                            updatedAt
                        }
                    }
                `
            })
            .expect(200)
        
        const newdata = newresponse.body.data.getAllTodos
        assert.ok(newdata.some(todo => todo.id === testId))
        assert.ok(newdata.some(todo => todo.title === "TestTodoPleaseIgnore"))
    })

    it('GetTodoByID should return a Todo item with the selected id', async () => {
        const response = await request(API_URL)
            .post('/')
            .set('Authorization', accessToken)
            .send({
                query: `
                    query GetTodoById($id: ID!) {
                        getTodoById(id: $id) {
                            id
                            title
                            description
                            state
                            dueDate
                            createdAt
                            updatedAt
                        }
                    }
                `,
                variables: {
                    id:  testId
                }
            })
            .expect(200)
        
        const data = response.body.data.getTodoById

        // testing that the object is the Todo item with the given id
        assert.deepStrictEqual(data.id, testId)
        assert.deepStrictEqual(data.title, "TestTodoPleaseIgnore")
        assert.ok(data.description !== undefined)
        assert.deepStrictEqual(data.state, "doing")
        assert.ok(data.dueDate !== undefined)
        assert.ok(data.createdAt !== undefined)
        assert.ok(data.updatedAt !== undefined)
    })

    it('UpdateTodo should update a Todo item with the selected id', async () => {
        const response = await request(API_URL)
            .post('/')
            .set('Authorization', accessToken)
            .send({
                query: `
                    mutation UpdateTodo($id: ID!, $title: String, $description: String, $state: State, $dueDate: String) {
                        updateTodo(id: $id, title: $title, description: $description, state: $state, dueDate: $dueDate) {
                            id
                            title
                            description
                            state
                            dueDate
                            createdAt
                            updatedAt
                        }
                    }
                `,
                variables: {
                    id:  testId,
                    title: "UpdatedTestTitle",
                    description: "UpdatedDescription",
                    state: "done",
                    dueDate: "2026-12-16 23:43:25"
                }
            })
            .expect(200)
        // console.log("Update response body:", response.body)
        const data = response.body.data.updateTodo

        assert.deepStrictEqual(data.id, testId)
        assert.deepStrictEqual(data.title, "UpdatedTestTitle")
        assert.deepStrictEqual(data.description, "UpdatedDescription")
        assert.deepStrictEqual(data.state, "done")
        assert.ok(data.dueDate !== undefined)
        assert.ok(data.createdAt !== undefined)
        assert.ok(data.updatedAt !== undefined)

        const newresponse = await request(API_URL)
            .post('/')
            .set('Authorization', accessToken)
            .send({
                query: `
                    query GetTodoById($id: ID!) {
                        getTodoById(id: $id) {
                            id
                            title
                            description
                            state
                            dueDate
                            createdAt
                            updatedAt
                        }
                    }
                `,
                variables: {
                    id:  testId
                }
            })
            .expect(200)
        
        const newdata = newresponse.body.data.getTodoById

        // testing that the object is the Todo item with the given id
        assert.deepStrictEqual(newdata.id, testId)
        assert.deepStrictEqual(newdata, data)
    })

    it('DeleteTodo should delete a Todo item with the selected id and return true', async () => {
        const response = await request(API_URL)
            .post('/')
            .set('Authorization', accessToken)
            .send({
                query: `
                    mutation DeleteTodo($id: ID!) {
                        deleteTodo(id: $id)
                    }
                `,
                variables: {
                    id:  testId
                }
            })
            .expect(200)
        
        assert.deepStrictEqual(response.body.data.deleteTodo, true)

        const newresponse = await request(API_URL)
            .post('/')
            .set('Authorization', accessToken)
            .send({
                query: `
                    query GetTodoById($id: ID!) {
                        getTodoById(id: $id) {
                            id
                            title
                            description
                            state
                            dueDate
                            createdAt
                            updatedAt
                        }
                    }
                `,
                variables: {
                    id:  testId
                }
            })
            .expect(200)
        
        const newdata = newresponse.body.data.getTodoById
        assert.deepStrictEqual(newdata, null)
    })

    // after() runs once after all tests in this suite finish.
    // We use it to shut down the API server.
    after(async () => {

        // Check that a server process exists and is still running.
        if (serverProcess && serverProcess.exitCode === null) {

            // Ask the operating system to terminate the process.
            serverProcess.kill('SIGTERM')

            // Wait until the process has actually exited.
            await once(serverProcess, 'exit')
        }
    })
})
