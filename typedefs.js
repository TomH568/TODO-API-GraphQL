export const typeDefs = `
    """
    Authentication payload returned after a successful login.
    Conatains JWT token and related metadata.
    """
    type LoginResponse {
        "The username used for login"
        username: String!
        "The access token generated for the authenticated user"
        access_token: String!
        "The type of authentication token (typically 'Bearer ')"
        token_type: String!
        "Time remaining until the access token expires"
        expires_in: String!
    }

    """
    All valid states of the Todo items.
    """
    enum State {
        todo
        doing
        done
    }

    """
    Represents a Todo item record stored in the system.
    """
    type Todoitem {
        "Unique identifier for the Todo item (uuidv4)"
        id: ID!
        "The title of the Todo item"
        title: String!
        "Description of the Todo item (optional)"
        description: String
        "Current state of the Todo item"
        state: State!
        "Due date of the Todo item (optional)"
        dueDate: String
        "Time when the Todo item was created"
        createdAt: String!
        "Time when the Todo item was last updated"
        updatedAt: String!
    }

    """
    Root query type defining the available read operations.
    """
    type Query {
        """
        Retrieve all Todo items from the database.
        Returns a list of Todo items.
        """ 
        getAllTodos: [Todoitem!]!
        """
        Retrieve all Todo items from the database in CSV format.
        Returns csv.
        """
        getAllTodosCSV: String!
        """
        Retrieve all Todo items with the selected state.
        Returns a list of Todo items.

        Arguments:
        - 'state': state of the Todo item.
        """
        getTodosByState(state: State!): [Todoitem!]!
        """
        Retrieve a specific Todo item by their ID.
        Returns a Todo item if found.

        Arguments:
        - 'id': the unique identifier of the Todo item.
        """
        getTodoById(id: ID!): Todoitem
    }

    """
    Root mutation type defining operations that modify data.
    """
    type Mutation {
        """
        Authenticate a user and return an access token.

        Arguments:
        - 'username': The username of the user
        - 'password': The user's password

        Returns a LoginResponse containning the authentication token and related metadata.
        """
        login(username: String!, password: String!): LoginResponse!

        """
        Add a new Todo item to the database.

        Arguments:
        - 'title': the title of the Todo item (required)
        - 'description': the description of the Todo item (optional)
        - 'state': the state of the Todo item (optional)
        - 'dueDate': the due date of the Todo item (optional)

        Returns the newly created Todo object.
        """
        addTodo(title: String!, description: String, state: State=todo, dueDate: String): Todoitem!

        """
        Update a Todo item's title, descrption, state or due date, selected by its id.

        Arguments:
        - 'title': the title of the Todo item (optional)
        - 'description': the description of the Todo item (optional)
        - 'state': the state of the Todo item (optional)
        - 'dueDate': the due date of the Todo item (optional)

        Returns the updated Todo object.
        """
        updateTodo(id: ID!, title: String, description: String, state: State, dueDate: String): Todoitem!

        """
        Delete a Todo item using its id.

        Arguments:
        - 'id': unique identifier for the Todo item
        """
        deleteTodo(id: ID!): Boolean!
    }

`