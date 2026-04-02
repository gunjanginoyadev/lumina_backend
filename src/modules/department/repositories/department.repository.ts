import { PoolClient, QueryResult } from "pg";
import type { IDepartmentRepository } from "./department.repository.types";
import { db } from "../../../config/dbClient";

export type Department = {
    id: string;
    name: string;
    description: string;
};

export class DepartmentRepository implements IDepartmentRepository {
    getDepartmentFromId(id: string): Promise<QueryResult> {
        return db.query('SELECT * FROM departments WHERE id=$1', [id]);
    }

    getDepartmentFromName(name: string): Promise<QueryResult> {
        return db.query('SELECT id, name, description FROM departments WHERE name=$1', [name])
    }

    countDepartments(): Promise<QueryResult<{ total: string }>> {
        return db.query<{ total: string }>('SELECT COUNT(*) AS total FROM departments');
    }

    updateDepartmentFromId(client: PoolClient ,id: number, name?: String, description?: String): Promise<QueryResult> {
        const fields: string[] = [];
        const values: any[] = [];

        let index = 1;

        if (name !== undefined) {
            fields.push(`name = $${index++}`);
            values.push(name);
        }

        if (description !== undefined) {
            fields.push(`description = $${index++}`);
            values.push(description);
        }

        // Add id at the end
        values.push(id);

        const query = `UPDATE departments SET ${fields.join(', ')} WHERE id = $${index} RETURNING *`;

        return client.query(
            query, values
        );
    }

    deleteDepartmentFromId(id: number): Promise<QueryResult> {
        return db.query<QueryResult>('DELETE fROM departments WHERE id=$1', [id]);
    }

    addDepartment(name: string, description: string): Promise<QueryResult> {
        return db.query<QueryResult>(
            'INSERT INTO departments (name, description) VALUES ($1, $2) RETURNING *',
            [name, description]
        );
    }

    getDepartments(
        page: number,
        limit: number,
    ): Promise<QueryResult> {
        const skip = limit * (page - 1);

        return db.query<QueryResult>(
            'SELECT * FROM departments ORDER BY id ASC LIMIT $1 OFFSET $2',
            [limit, skip]
        );
    }

}