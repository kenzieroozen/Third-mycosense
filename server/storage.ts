import {
  users,
  soilDataUploads,
  soilDataPoints,
  type User,
  type UpsertUser,
  type SoilDataUpload,
  type InsertSoilDataUpload,
  type SoilDataPoint,
  type InsertSoilDataPoint,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, avg, min, max } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Soil data operations
  createSoilDataUpload(upload: InsertSoilDataUpload): Promise<SoilDataUpload>;
  getSoilDataUploads(userId: string): Promise<SoilDataUpload[]>;
  getSoilDataUploadById(id: string): Promise<SoilDataUpload | undefined>;
  
  // Soil data points operations
  createSoilDataPoints(points: InsertSoilDataPoint[]): Promise<SoilDataPoint[]>;
  getSoilDataPointsByUploadId(uploadId: string): Promise<SoilDataPoint[]>;
  getAllSoilDataPointsForUser(userId: string): Promise<SoilDataPoint[]>;
  
  // Analytics operations
  getSoilDataStatistics(userId: string): Promise<{
    totalSamples: number;
    riskAreas: number;
    avgVoltage: number;
    coverageArea: number;
    riskDistribution: { safe: number; moderate: number; high: number };
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Soil data operations
  async createSoilDataUpload(upload: InsertSoilDataUpload): Promise<SoilDataUpload> {
    const [created] = await db
      .insert(soilDataUploads)
      .values(upload)
      .returning();
    return created;
  }

  async getSoilDataUploads(userId: string): Promise<SoilDataUpload[]> {
    return await db
      .select()
      .from(soilDataUploads)
      .where(eq(soilDataUploads.userId, userId))
      .orderBy(desc(soilDataUploads.uploadedAt));
  }

  async getSoilDataUploadById(id: string): Promise<SoilDataUpload | undefined> {
    const [upload] = await db
      .select()
      .from(soilDataUploads)
      .where(eq(soilDataUploads.id, id));
    return upload;
  }

  // Soil data points operations
  async createSoilDataPoints(points: InsertSoilDataPoint[]): Promise<SoilDataPoint[]> {
    if (points.length === 0) return [];
    
    return await db
      .insert(soilDataPoints)
      .values(points)
      .returning();
  }

  async getSoilDataPointsByUploadId(uploadId: string): Promise<SoilDataPoint[]> {
    return await db
      .select()
      .from(soilDataPoints)
      .where(eq(soilDataPoints.uploadId, uploadId));
  }

  async getAllSoilDataPointsForUser(userId: string): Promise<SoilDataPoint[]> {
    return await db
      .select({
        id: soilDataPoints.id,
        uploadId: soilDataPoints.uploadId,
        x: soilDataPoints.x,
        y: soilDataPoints.y,
        voltage: soilDataPoints.voltage,
        pollutant: soilDataPoints.pollutant,
        riskLevel: soilDataPoints.riskLevel,
        createdAt: soilDataPoints.createdAt,
      })
      .from(soilDataPoints)
      .innerJoin(soilDataUploads, eq(soilDataPoints.uploadId, soilDataUploads.id))
      .where(eq(soilDataUploads.userId, userId))
      .orderBy(desc(soilDataPoints.createdAt));
  }

  // Analytics operations
  async getSoilDataStatistics(userId: string): Promise<{
    totalSamples: number;
    riskAreas: number;
    avgVoltage: number;
    coverageArea: number;
    riskDistribution: { safe: number; moderate: number; high: number };
  }> {
    // Get all data points for the user
    const dataPoints = await this.getAllSoilDataPointsForUser(userId);
    
    if (dataPoints.length === 0) {
      return {
        totalSamples: 0,
        riskAreas: 0,
        avgVoltage: 0,
        coverageArea: 0,
        riskDistribution: { safe: 0, moderate: 0, high: 0 },
      };
    }

    // Calculate statistics
    const totalSamples = dataPoints.length;
    const riskAreas = dataPoints.filter(p => p.riskLevel === 'moderate' || p.riskLevel === 'high').length;
    
    const voltageSum = dataPoints.reduce((sum, point) => sum + parseFloat(point.voltage), 0);
    const avgVoltage = voltageSum / totalSamples;

    // Calculate coverage area (simplified as percentage of unique coordinates)
    const uniqueCoordinates = new Set(dataPoints.map(p => `${p.x},${p.y}`));
    const coverageArea = Math.min((uniqueCoordinates.size / totalSamples) * 100, 100);

    // Risk distribution
    const riskDistribution = dataPoints.reduce(
      (acc, point) => {
        acc[point.riskLevel as keyof typeof acc]++;
        return acc;
      },
      { safe: 0, moderate: 0, high: 0 }
    );

    return {
      totalSamples,
      riskAreas,
      avgVoltage: Math.round(avgVoltage * 100) / 100,
      coverageArea: Math.round(coverageArea * 10) / 10,
      riskDistribution,
    };
  }
}

export const storage = new DatabaseStorage();
