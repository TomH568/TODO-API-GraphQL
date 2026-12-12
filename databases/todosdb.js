import {pool} from './mariadb.js'
import { createNewTodo, toCsv } from '../services/todosService.js'

export const getAllTodos = async (format=null) => {
    let conn

    try {
        conn = await pool.getConnection()

        const rows = await conn.query(
            'SELECT * FROM todoitems',
        )
        if (format == "text/csv") {
            return rows.length > 0 ? toCsv(rows) : null
        }
        
        return rows.length > 0 ? rows : null
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release();
    }
};

export const getTodoById = async (id) => {
    let conn

    try {
        conn = await pool.getConnection()

        const rows = await conn.query(
            'SELECT * FROM todoitems WHERE id = ?', [id]
        )

        return rows.length > 0 ? rows[0] : null  
    } catch (error) {
        console.error('Database error:', error);
        throw error;
    } finally {
        if (conn) conn.release();
    }
};

export const getTodosByState = async (state) => {
    let conn

    try {
        conn = await pool.getConnection()

        const rows = await conn.query(
            'SELECT * FROM todoitems WHERE state = ?', [state]
        )

        return rows.length > 0 ? rows : null  
    } catch (error) {
        console.error('Database error:', error);
        throw error;
    } finally {
        if (conn) conn.release();
    }
};

export const addTodo = async (newTodo) => {
    let conn

    try {
        conn = await pool.getConnection()
        
        const newTodoData = createNewTodo(newTodo.title, newTodo.description, newTodo.state, newTodo.dueDate)

        const result = await conn.query(
            'INSERT INTO todoitems (id, title, description, state, dueDate, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
            [newTodoData.id, newTodoData.title, newTodoData.description ?? null, newTodoData.state ?? null, newTodoData.dueDate ?? null]
        )
        if (result.affectedRows !== 1) {
            throw new Error('Todo item insertion failed')
        }
        await conn.commit()

        return await getTodoById(newTodoData.id)
    } catch (error) {
        console.log('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
};

export const updateTodo = async (updatedTodo) => {
    let conn

    try {
        if (await getTodoById(updatedTodo.id)) { // check first if Todo exist with id
            conn = await pool.getConnection()
            
            const newTodoData = {
                id: updatedTodo.id,
                title: updatedTodo.title,
                description: updatedTodo.description,
                state: updatedTodo.state,
                dueDate: updatedTodo.dueDate
            }

            
            const result = await conn.query( // only update with values that are not undefined
                'UPDATE todoitems SET title=COALESCE(?, title), description=COALESCE(?, description), state=COALESCE(?, state), dueDate=COALESCE(?, dueDate), updatedAt=NOW() WHERE id=?',
                [newTodoData.title ?? null, newTodoData.description ?? null, newTodoData.state ?? null, newTodoData.dueDate ?? null, newTodoData.id]
            )
            if (result.affectedRows !== 1) {
                throw new Error('Updating todo item failed')
            }
            await conn.commit()

            return await getTodoById(newTodoData.id)
        } else {
            return null
        }
    } catch (error) {
        console.log('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
};

export const deleteTodo = async (id) => {
    let conn

    try {
        if (await getTodoById(id)) { // check first if Todo exist with id
            conn = await pool.getConnection()

            const result = await conn.query(
                'DELETE FROM todoitems WHERE id = ?', 
                [id]
            )

            if (result.affectedRows !== 1) {
                throw new Error('Deleting todo item failed')
            }
            await conn.commit()

            return true
        } else {
            return false
        }
    } catch (error) {
        console.error('Database error:', error);
        throw error;
    } finally {
        if (conn) conn.release();
    }
};