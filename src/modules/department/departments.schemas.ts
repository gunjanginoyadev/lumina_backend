import { z } from 'zod';

export const addDepartmentSchema = z.object({
    name: z.string('Name is required').trim().min(1, 'Name is required'),
    description: z.string('Description is required').trim().min(1, 'Description is required'),
});

export const updateDepartmentSchema = z
    .object({
        name: z.string().trim().min(1, 'Name cannot be empty').optional(),
        description: z.string().trim().min(1, 'Description cannot be empty').optional(),
    })
    .refine(
        (data) => data.name !== undefined || data.description !== undefined,
        {
            message: 'At least one of name or description is required',
        }
    );

export type AddDepartmentSchema = z.infer<typeof addDepartmentSchema>;
export type UpdateDepartmentSchema = z.infer<typeof updateDepartmentSchema>;