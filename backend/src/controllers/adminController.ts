import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { db } from '../utils/db';
import { z } from 'zod';
import { UserRole } from '../types';

// -- DEPARTMENT MANAGEMENT --

const departmentSchema = z.object({
  name: z.string().min(1),
  location: z.string().min(1),
});

export const getDepartments = async (req: Request, res: Response) => {
  const departments = await db.department.findMany({
    include: { _count: { select: { users: true, assets: true } } }
  });
  res.json(departments);
};

export const createDepartment = async (req: Request, res: Response) => {
  try {
    const data = departmentSchema.parse(req.body);
    const department = await db.department.create({ data });
    res.status(201).json(department);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: error.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateDepartment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = departmentSchema.parse(req.body);
    const department = await db.department.update({ where: { id }, data });
    res.json(department);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update department' });
  }
};

export const deleteDepartment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await db.department.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete department. Ensure no users or assets are linked.' });
  }
};

// -- USER MANAGEMENT --

const userSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6), // Admin sets an initial password
  role: z.nativeEnum(UserRole),
  departmentId: z.string().optional().nullable(),
});

export const getUsers = async (req: Request, res: Response) => {
  const users = await db.user.findMany({
    select: { id: true, name: true, email: true, role: true, departmentId: true, department: true, createdAt: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json(users);
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const data = userSchema.parse(req.body);
    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    const user = await db.user.create({
      data: {
        ...data,
        password: hashedPassword
      },
      select: { id: true, name: true, email: true, role: true, departmentId: true }
    });
    
    res.status(201).json(user);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: error.errors });
    // @ts-ignore
    if (error.code === 'P2002') return res.status(400).json({ error: 'Email already exists' });
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // We make password optional for updates
    const updateSchema = userSchema.partial().extend({
       password: z.string().min(6).optional()
    });
    const data = updateSchema.parse(req.body);
    
    const updateData: any = { ...data };
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const user = await db.user.update({
      where: { id },
      data: updateData,
      select: { id: true, name: true, email: true, role: true, departmentId: true }
    });
    
    res.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: error.errors });
    res.status(400).json({ error: 'Failed to update user' });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await db.user.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete user. Ensure no dependencies exist.' });
  }
};
