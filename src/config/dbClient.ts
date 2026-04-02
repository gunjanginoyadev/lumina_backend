import { pool } from './db';
import { PoolClient, QueryResult, QueryResultRow } from 'pg';

type QueryParams = any[];

export const db = {
    // ✅ Normal query
    query: async <T extends QueryResultRow = any>(
        text: string,
        params?: QueryParams
    ): Promise<QueryResult<T>> => {
        try {
            const res = await pool.query<T>(text, params);
            return res;
        } catch (error) {
            console.error('❌ DB Query Error:', { text, params, error });
            throw error;
        }
    },

    // 🔥 Transaction wrapper
    transaction: async <T>(
        callback: (client: PoolClient) => Promise<T>
    ): Promise<T> => {
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            const result = await callback(client);

            await client.query('COMMIT');
            return result;
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('❌ Transaction Error:', error);
            throw error;
        } finally {
            client.release();
        }
    },
};