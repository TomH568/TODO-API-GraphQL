<h1>Overview</h1>
This is a repository created for assignments for the course API Programming IC10025-3003 Autumn 2026 with the goal of learning GraphQL.<br><br>

To access the API, authorization is needed. Since this API is made for learning, there are two predefined users. <br><br>

The API allows to create/read/update/delete TODO-tasks using a simulated database while running on localhost:3000. Tasks are objects stored in JavaScript array and have unique IDs.
<h2>API Endpoints</h2>

- POST /todos
- GET /todos 
    - Supports query filter ?state=todo|doing|done
- GET /todos/{id}
- PUT /todos/{id}
- DELETE /todos/{id}


<h2>TODO-object</h2>

{<br>
    &emsp;id: (string, created with uuidv4),<br>
    &emsp;title: (string, required),<br>
    &emsp;description: (string, optional;default null),<br>
    &emsp;state: (todo|doing|done, required;default todo),<br>
    &emsp;dueDate: (optional;default null),<br>
    &emsp;createdAt: (time when object was created),<br>
    &emsp;modifiedAt: (time when object was last modified)<br>
}

<h2>Notes</h2>
