import { Request, Response } from 'express';
import { prisma } from '../db';
import { AssetStatus } from '../types';

// Helper to generate customAssetId: KA-{DEPT_CODE}-{YEAR}-{SEQUENCE}
async function generateCustomId(departmentId: string): Promise<string> {
  const dept = await prisma.department.findUnique({
    where: { id: departmentId },
    select: { code: true }
  });

  if (!dept) throw new Error('Department not found');

  const year = new Date().getFullYear().toString();
  const prefix = `KA-${dept.code}-${year}-`;

  // Find the latest asset with this prefix
  const lastAsset = await prisma.asset.findFirst({
    where: {
      customAssetId: {
        startsWith: prefix
      }
    },
    orderBy: {
      customAssetId: 'desc'
    }
  });

  let sequence = 1;
  if (lastAsset) {
    const lastSequenceStr = lastAsset.customAssetId.replace(prefix, '');
    sequence = parseInt(lastSequenceStr, 10) + 1;
  }

  return `${prefix}${sequence.toString().padStart(3, '0')}`;
}

export const getAssets = async (req: Request, res: Response) => {
  const { status, departmentId, category } = req.query;

  const assets = await prisma.asset.findMany({
    where: {
      status: status ? (status as AssetStatus) : undefined,
      departmentId: departmentId ? (departmentId as string) : undefined,
      category: category ? (category as string) : undefined,
    },
    include: {
      department: true,
      custodian: {
        select: { id: true, name: true, email: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json(assets);
};

export const getAssetById = async (req: Request, res: Response) => {
  const { id } = req.params;

  const asset = await prisma.asset.findUnique({
    where: { id },
    include: {
      department: true,
      custodian: {
        select: { id: true, name: true, email: true }
      },
      transfers: {
        include: {
          requestedBy: { select: { name: true } },
          approvedBy: { select: { name: true } }
        },
        orderBy: { requestDate: 'desc' }
      }
    }
  });

  if (!asset) {
    return res.status(404).json({ error: 'Asset not found' });
  }

  res.json(asset);
};

export const createAsset = async (req: Request, res: Response) => {
  const { category, description, purchaseDate, purchaseValue, departmentId, custodianId } = req.body;

  try {
    const customAssetId = await generateCustomId(departmentId);

    const asset = await prisma.asset.create({
      data: {
        customAssetId,
        category,
        description,
        purchaseDate: new Date(purchaseDate),
        purchaseValue: parseFloat(purchaseValue),
        departmentId,
        custodianId: custodianId || null,
        status: AssetStatus.AVAILABLE
      },
      include: {
        department: true,
        custodian: { select: { name: true } }
      }
    });

    res.status(201).json(asset);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const updateAsset = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { category, description, purchaseDate, purchaseValue, status, departmentId, custodianId } = req.body;

  try {
    const asset = await prisma.asset.update({
      where: { id },
      data: {
        category,
        description,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
        purchaseValue: purchaseValue ? parseFloat(purchaseValue) : undefined,
        status: status ? (status as AssetStatus) : undefined,
        departmentId,
        custodianId: custodianId === null ? null : (custodianId || undefined),
      },
      include: {
        department: true,
        custodian: { select: { name: true } }
      }
    });

    res.json(asset);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteAsset = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    await prisma.asset.delete({
      where: { id }
    });
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
