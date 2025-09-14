import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertSoilDataUploadSchema, insertSoilDataPointSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import { parse } from "csv-parse/sync";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Helper function to calculate risk level based on voltage and pollutant
function calculateRiskLevel(voltage: number, pollutant: number): string {
  if (voltage > 5 || pollutant > 2) return 'high';
  if (voltage > 3 || pollutant > 1) return 'moderate';
  return 'safe';
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Soil data upload routes
  app.post('/api/soil-data/upload', isAuthenticated, upload.single('csvFile'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const userId = req.user.claims.sub;
      const csvContent = req.file.buffer.toString('utf-8');
      
      // Parse CSV
      let records;
      try {
        records = parse(csvContent, {
          columns: true,
          skip_empty_lines: true,
          trim: true
        });
      } catch (parseError) {
        return res.status(400).json({ message: "Invalid CSV format" });
      }

      // Validate CSV structure
      if (records.length === 0) {
        return res.status(400).json({ message: "CSV file is empty" });
      }

      const requiredColumns = ['x', 'y', 'voltage', 'pollutant'];
      const firstRecord = records[0] as Record<string, string>;
      const missingColumns = requiredColumns.filter(col => !(col in firstRecord));
      
      if (missingColumns.length > 0) {
        return res.status(400).json({ 
          message: `Missing required columns: ${missingColumns.join(', ')}` 
        });
      }

      // Create upload record
      const uploadData = {
        userId,
        filename: `${Date.now()}_${req.file.originalname}`,
        originalFilename: req.file.originalname,
        totalRows: records.length
      };

      const upload = await storage.createSoilDataUpload(uploadData);

      // Process and validate data points
      const dataPoints = [];
      const errors = [];

      for (let i = 0; i < records.length; i++) {
        const record = records[i] as Record<string, string>;
        try {
          const x = parseFloat(record.x);
          const y = parseFloat(record.y);
          const voltage = parseFloat(record.voltage);
          const pollutant = parseFloat(record.pollutant);

          if (isNaN(x) || isNaN(y) || isNaN(voltage) || isNaN(pollutant)) {
            errors.push(`Row ${i + 1}: Invalid numeric values`);
            continue;
          }

          const riskLevel = calculateRiskLevel(voltage, pollutant);

          dataPoints.push({
            uploadId: upload.id,
            x: x.toString(),
            y: y.toString(),
            voltage: voltage.toString(),
            pollutant: pollutant.toString(),
            riskLevel
          });
        } catch (error) {
          errors.push(`Row ${i + 1}: ${error}`);
        }
      }

      if (dataPoints.length === 0) {
        return res.status(400).json({ 
          message: "No valid data points found", 
          errors 
        });
      }

      // Insert data points
      await storage.createSoilDataPoints(dataPoints);

      res.json({
        message: "File uploaded successfully",
        upload: {
          id: upload.id,
          filename: upload.originalFilename,
          totalRows: upload.totalRows,
          validRows: dataPoints.length,
          errors: errors.length
        },
        errors: errors.slice(0, 10) // Return first 10 errors only
      });

    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Get user's uploads
  app.get('/api/soil-data/uploads', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const uploads = await storage.getSoilDataUploads(userId);
      res.json(uploads);
    } catch (error) {
      console.error("Error fetching uploads:", error);
      res.status(500).json({ message: "Failed to fetch uploads" });
    }
  });

  // Get data points for a specific upload
  app.get('/api/soil-data/uploads/:uploadId/points', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { uploadId } = req.params;
      
      // Verify upload belongs to user
      const upload = await storage.getSoilDataUploadById(uploadId);
      if (!upload || upload.userId !== userId) {
        return res.status(404).json({ message: "Upload not found" });
      }

      const points = await storage.getSoilDataPointsByUploadId(uploadId);
      res.json(points);
    } catch (error) {
      console.error("Error fetching data points:", error);
      res.status(500).json({ message: "Failed to fetch data points" });
    }
  });

  // Get all user's data points
  app.get('/api/soil-data/points', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const points = await storage.getAllSoilDataPointsForUser(userId);
      res.json(points);
    } catch (error) {
      console.error("Error fetching data points:", error);
      res.status(500).json({ message: "Failed to fetch data points" });
    }
  });

  // Get dashboard statistics
  app.get('/api/soil-data/statistics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const statistics = await storage.getSoilDataStatistics(userId);
      res.json(statistics);
    } catch (error) {
      console.error("Error fetching statistics:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Export data points as CSV
  app.get('/api/soil-data/export', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const points = await storage.getAllSoilDataPointsForUser(userId);
      
      if (points.length === 0) {
        return res.status(404).json({ message: "No data to export" });
      }

      // Generate CSV content
      const csvHeader = 'x,y,voltage,pollutant,risk_level,created_at\n';
      const csvContent = points.map(point => 
        `${point.x},${point.y},${point.voltage},${point.pollutant},${point.riskLevel},${point.createdAt}`
      ).join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="soil_data_export_${Date.now()}.csv"`);
      res.send(csvHeader + csvContent);
    } catch (error) {
      console.error("Error exporting data:", error);
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
