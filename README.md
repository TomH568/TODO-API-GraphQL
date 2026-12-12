<h1>Overview</h1>
This is a repository created for assignments for the course API Programming IC10025-3003 Autumn 2026 with the goal of learning GraphQL.<br><br>

To access the API, authorization is needed. Since this API is made for learning, there are two predefined users. <br><br>

The API allows to create/read/update/delete Todo items using a MariaDB database while the Apollo server runs at <a>localhost:4000</a>.

My REST api version: <a>https://github.com/TomH568/TODO-API</a>

<h2>API Endpoints</h2>

POST /
- <b>Queries</b>:
    - <b>getAllTodos</b>
        - Returns a list of all Todos in database.
    - <b>getAllTodosCSV</b>
        - Returns all Todos in database in CSV format.
    - <b>getTodoByID(id: ID!)</b>
        - Returns Todo item with provided id.
    - <b>getTodosByState(state: State!)</b>
        - Returns a list of all Todos in database that has the provided state.
- <b>Mutations:</b>
    - <b>login(username: String!, password: String!)</b>
        - Login using username and password. Returns username, access token and time that the access token is valid.
    - <b>addTodo(title: String!, description: String, state: State, dueDate: String)</b>
        - Add a new Todo item to the database. Returns the newly created Todo item.
    - <b>updateTodo(id: ID!, title: String, description: String, state: State, dueDate: String)</b>
        - Update a Todo item in the database with the selected id. Returns the updated Todo item.
    - <b>deleteTodo(id: ID!)</b>
        - Delete a Todo item in the database with the selected id. Returns true if successful. 


<h2>TODO-object</h2>

{<br>
    &emsp;id: (string, unique;created with uuidv4),<br>
    &emsp;title: (string, required),<br>
    &emsp;description: (string, optional;default null),<br>
    &emsp;state: (todo|doing|done, required;default todo),<br>
    &emsp;dueDate: (optional;default null),<br>
    &emsp;createdAt: (time when object was created),<br>
    &emsp;updatedAt: (time when object was last modified)<br>
}

<h2>Notes</h2>

AI disclaimer: AI was used in <code>dateService.js</code> for creating regex to verify MariaDB compatible date formating and for lines converting a javascript date object to correct format. 
