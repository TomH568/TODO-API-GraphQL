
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


    // The individual test cases (it blocks) go here.
    // Example:
    //
    // it('should return a valid GraphQL response', async () => {
    //     const response = await request(API_URL)
    //         .post('/')
    //         .send({ query: '{ __typename }' })
    //
    //     assert.equal(response.status, 200)
    // })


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
