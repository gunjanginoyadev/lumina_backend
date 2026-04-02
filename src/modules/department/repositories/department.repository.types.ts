import { PoolClient, QueryResult } from "pg";

export interface IDepartmentRepository {
    addDepartment(name: String, description: String): Promise<QueryResult>;
    getDepartments(page: number, limit: number): Promise<QueryResult>;
    countDepartments(): Promise<QueryResult<{ total: String }>>;
    getDepartmentFromName(name: String): Promise<QueryResult>;
    getDepartmentFromId(id: String): Promise<QueryResult>;
    updateDepartmentFromId(client: PoolClient ,id: number, title?: String, description?: String): Promise<QueryResult>;
    deleteDepartmentFromId(id: number): Promise<QueryResult>;
}